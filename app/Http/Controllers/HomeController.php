<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\AppSetting;
use App\Models\Banner;
use App\Models\Branch;
use App\Models\Brand;
use App\Models\Color;
use App\Models\Product;
use App\Models\Type;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index(Request $request)
    {
        $firstBranch = Branch::first();
        $defaultParams = [
            'useByDate'    => Carbon::now()->addDays(2)->format('d-m-Y'),
            'duration'     => 1,
            'city'         => $firstBranch ? $firstBranch->id : null,
            'shippingType' => 'Next day',
        ];

        if (!$request->has(array_keys($defaultParams))) {
            return redirect()
                ->route('home.index', $defaultParams)
                ->with('showModal', true);
        }

        $baseFilters = $request->only(array_keys($defaultParams));
        $extraFilters = $request->only([
            'sortBy',
            'direction',
            'minPrice',
            'maxPrice',
            'brand',
            'size',
            'color',
            'type',
            'search',
        ]);

        $products = $this->getProductsByFilters($baseFilters, $extraFilters, $request->boolean('available'));
        $banners = Banner::with('type')
            ->where('is_active', true)
            ->orderBy('id')
            ->take(4)
            ->get();
        $appSetting = AppSetting::first();
        $branchs = Branch::all();
        $showModal = session('showModal', false);
        $brands = Brand::orderBy('name', 'asc')->get();
        $colors = Color::orderBy('name', 'asc')->get();
        $types = Type::orderBy('name', 'asc')->get();

        return Inertia::render('front-end/home-page', 
            compact('branchs', 'products', 'banners', 'appSetting', 'showModal', 'baseFilters', 'brands', 'colors', 'types')
        );
    }

    public function howToOrder(Request $request)
    {
        return $this->renderInfoPage('front-end/how-to-order-page', $request);
    }

    public function termsAndConditions(Request $request)
    {
        return $this->renderInfoPage('front-end/terms-and-conditions-page', $request);
    }

    public static function resolveScheduleFilters(Request $request): array
    {
        $firstBranch = Branch::first();
        $defaultDate = Carbon::now()->addDays(2)->format('d-m-Y');

        $useByDate = $request->query('useByDate');
        if (
            !is_string($useByDate) ||
            !preg_match('/^\d{2}-\d{2}-\d{4}$/', $useByDate) ||
            !Carbon::canBeCreatedFromFormat($useByDate, 'd-m-Y')
        ) {
            $useByDate = $defaultDate;
        }

        $duration = max(1, (int) $request->query('duration', 1));
        $city = $request->query('city');
        $resolvedCity = ($city !== null && $city !== '')
            ? (string) $city
            : ($firstBranch ? (string) $firstBranch->id : '');

        $shippingType = $request->query('shippingType', 'Next day');
        if (!in_array($shippingType, ['Next day', 'Same day'], true)) {
            $shippingType = 'Next day';
        }

        return [
            'useByDate'    => $useByDate,
            'duration'     => $duration,
            'city'         => $resolvedCity,
            'shippingType' => $shippingType,
        ];
    }

    private function renderInfoPage(string $component, Request $request)
    {
        return Inertia::render($component, [
            'appSetting'  => AppSetting::first(),
            'branchs'     => Branch::all(),
            'baseFilters' => self::resolveScheduleFilters($request),
        ]);
    }

    private function getProductsByFilters(array $filters, array $extraFilters = [], $isAvailable)
    {
        $params = $this->constructPrams($filters);

        $startDate = $params['startDate'];
        $endDate   = $params['endDate'];

        $query = Product::query()
            ->select([
                'products.*',

                // count fixed stock
                DB::raw('(
                    SELECT COALESCE(SUM(sz.quantity), 0)
                    FROM sizes sz
                    WHERE sz.product_id = products.id
                ) as total_stock'),

                // count rented stock (in periode, process/shipped status)
                DB::raw('(
                    SELECT COALESCE(SUM(oi.quantity), 0)
                    FROM order_items oi
                    JOIN orders o ON o.id = oi.order_id
                    WHERE oi.product_id = products.id
                    AND o.status IN ("process", "shipped")
                    AND DATE(oi.estimated_delivery_date) <= DATE("' . $endDate . '")
                    AND DATE(oi.estimated_return_date) >= DATE("' . $startDate . '")
                ) as rented_stock'),

                // count available stock (fixed stock - rented)
                DB::raw('(
                    (SELECT COALESCE(SUM(sz.quantity), 0)
                    FROM sizes sz
                    WHERE sz.product_id = products.id)
                    -
                    (SELECT COALESCE(SUM(oi.quantity), 0)
                    FROM order_items oi
                    JOIN orders o ON o.id = oi.order_id
                    WHERE oi.product_id = products.id
                    AND o.status IN ("process", "shipped")
                    AND DATE(oi.estimated_delivery_date) <= DATE("' . $endDate . '")
                    AND DATE(oi.estimated_return_date) >= DATE("' . $startDate . '"))
                ) as available_stock'),
            ])
            ->when($filters['city'], fn($q) => $q->where('branch_id', $filters['city']))
            // ->when($filters['duration'], fn($q) =>
            //     $q->where('rent_periode', '>=', $filters['duration'])
            // )
            ->with(['brand', 'types', 'priceDetail', 'sizes'])
            ->orderBy('upload_at', 'desc');

        // additional filter
        $this->getExtraFilters($query, $extraFilters, $isAvailable, $startDate, $endDate);

        // Pagination
        $products = $query->paginate(config('constants.items_per_page'));

        // mark out of stock and add two field
        $products->getCollection()->transform(function ($product) {
            $product->available_stock = max($product->available_stock, 0);
            $product->is_out_of_stock = $product->available_stock <= 0;
            return $product;
        });

        return [
            'data' => $products->items(),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page'    => $products->lastPage(),
                'per_page'     => $products->perPage(),
                'total'        => $products->total(),
            ],
        ];
    }

    private function getExtraFilters($query, array $extraFilters = [], $isAvailable = false, ?string $startDate = null, ?string $endDate = null)
    {
        //  Apply extra filters
        if (!empty($extraFilters['search'])) {
            $search = $extraFilters['search'];

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', '%' . $search . '%')
                    ->orWhereHas('brand', function ($qb) use ($search) {
                        $qb->where('name', 'like', '%' . $search . '%');
                    });
            });
        }
        $brands = $this->parseMultiFilter($extraFilters['brand'] ?? null);
        if (!empty($brands)) {
            $query->whereIn('brand_id', $brands);
        }

        $colors = $this->parseMultiFilter($extraFilters['color'] ?? null);
        if (!empty($colors)) {
            $query->whereIn('color_id', $colors);
        }

        $types = $this->parseMultiFilter($extraFilters['type'] ?? null);
        if (!empty($types)) {
            $query->whereHas('types', function ($q) use ($types) {
                $q->whereIn('types.id', $types);
            });
        }

        $sizes = $this->parseMultiFilter($extraFilters['size'] ?? null);
        if (!empty($sizes)) {
            $query->whereHas('sizes', function ($q) use ($sizes) {
                $q->whereIn('sizes.size', $sizes);
            });
        }
        if (!empty($extraFilters['minPrice']) || !empty($extraFilters['maxPrice'])) {
            $query->whereHas('priceDetail', function ($q) use ($extraFilters) {
                if (!empty($extraFilters['minPrice'])) {
                    $q->where('price_after_discount', '>=', $extraFilters['minPrice']);
                }
                if (!empty($extraFilters['maxPrice'])) {
                    $q->where('price_after_discount', '<=', $extraFilters['maxPrice']);
                }
            });
        }
        if ($isAvailable) {
            // new
            if ($startDate && $endDate) {
                $query->whereRaw('
                    (
                        (SELECT COALESCE(SUM(sz.quantity), 0)
                        FROM sizes sz
                        WHERE sz.product_id = products.id)
                        -
                        (SELECT COALESCE(SUM(oi.quantity), 0)
                        FROM order_items oi
                        JOIN orders o ON o.id = oi.order_id
                        WHERE oi.product_id = products.id
                        AND o.status IN (?, ?)
                        AND DATE(oi.estimated_delivery_date) <= DATE(?)
                        AND DATE(oi.estimated_return_date) >= DATE(?))
                    ) > 0
                ', ['process', 'shipped', $endDate, $startDate]);
            }

            $query->whereHas('sizes', function ($q) {
                $q->where('availability', true);
            });

            //old
            //  $query
            //     ->having('available_stock', '>', 0)
            //     ->whereHas('sizes', function ($q) {
            //          $q->where('availability', true);
            // });
        }
        // sorting
        if (!empty($extraFilters['sortBy'])) {
            $direction = $extraFilters['direction'] ?? 'asc';
            switch ($extraFilters['sortBy']) {
                case 'price_after_discount':
                    $query->reorder()
                        ->leftJoin('price_details', 'products.id', '=', 'price_details.product_id')
                        ->orderBy('price_details.price_after_discount', $direction);
                    break;
                case 'name':
                    $query->reorder()->orderBy('products.name', $direction);
                    break;
                case 'stock':
                    $targetStock = (int) $direction;
                    $query->reorder()
                        ->withSum(['sizes as available_stock_sum_quantity' => function ($q) {
                            $q->where('availability', true);
                        }], 'quantity')
                        ->orderByRaw('CASE WHEN available_stock_sum_quantity = ? THEN 0 ELSE 1 END ASC', [$targetStock])
                        ->orderByDesc('products.upload_at');
                    break;
                default:
                    $query->reorder()->orderByDesc('products.upload_at'); // fallback
                    break;
            }
        } else {
            $query->reorder()->orderByDesc('products.upload_at'); // default
        }
    }

    private function parseMultiFilter(mixed $value): array
    {
        if (is_array($value)) {
            return array_values(array_filter(array_map('trim', array_map('strval', $value)), fn($v) => $v !== ''));
        }

        if (is_string($value) && trim($value) !== '') {
            return array_values(array_filter(array_map('trim', explode(',', $value)), fn($v) => $v !== ''));
        }

        if (is_numeric($value)) {
            return [(string) $value];
        }

        return [];
    }

    private function constructPrams(array $filters){
        $useByDate = !empty($filters['useByDate'])
            ? Carbon::createFromFormat('d-m-Y', $filters['useByDate'])
            : null;

        $startDate = $useByDate;

        if ($useByDate && !empty($filters['shippingType'])) {
            $deliveryDate = $filters['shippingType'] === 'Next day'
                ? $useByDate->copy()->subDays(2)
                : $useByDate->copy()->subDay();
            $startDate = $deliveryDate;
        }

        if ($startDate && $startDate->lessThan(Carbon::today())) {
            $startDate = Carbon::today();
        }

        $endDate = $useByDate && !empty($filters['duration'])
            ? $useByDate->copy()->addDays((int) $filters['duration'])
            : null;

        return [
            'startDate' => $startDate?->format('Y-m-d'),
            'endDate'   => $endDate?->format('Y-m-d'),
        ];
    }
}

// blocking
// if (!empty($extraFilters['stock'])) {
//             $exactStock = $extraFilters['stock'];

//             $query->withSum(['sizes as available_sizes_sum_quantity' => function ($q) {
//                 $q->where('availability', true);
//             }], 'quantity')

//             ->having('available_sizes_sum_quantity', '=', $exactStock);
//         }