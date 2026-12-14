<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\AppSetting;
use App\Models\Branch;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function detail(string $code, Request $request)
    {
        $baseFilters = HomeController::resolveScheduleFilters($request);
        $appSetting = AppSetting::first();
        $branchs = Branch::all();

        $product = Product::with(['brand', 'types', 'color', 'branch', 'priceDetail', 'sizes'])
            ->where('code', $code)
            ->first();

        if (!$product) {
            return Inertia::render('front-end/product-detail-page', [
                'product'     => null,
                'appSetting'  => $appSetting,
                'branchs'     => $branchs,
                'baseFilters' => $baseFilters,
            ])->toResponse($request)->setStatusCode(404);
        }

        $params = $this->constructParamsFromRequest($request);
        $availabilityData = $product->getAvailabilityForPeriod($params['startDate'], $params['endDate']);

        $productData = $product->toArray();
        $productData['stock_breakdown'] = $availabilityData['stock_breakdown'];
        $productData['booked_dates'] = $availabilityData['booked_dates'];

        return Inertia::render('front-end/product-detail-page', [
            'product'     => $productData,
            'appSetting'  => $appSetting,
            'branchs'     => $branchs,
            'baseFilters' => $baseFilters,
        ]);
    }

    // for details product page
    public function showStockAvailable(Product $product, Request $request)
    {
        $product->load(['brand', 'types', 'color', 'branch', 'priceDetail', 'sizes']);

        $params = $this->constructParamsFromRequest($request);
        $startDate = $params['startDate'];
        $endDate   = $params['endDate'];

        $availabilityData = $product->getAvailabilityForPeriod($startDate, $endDate);

        $productData = $product->toArray();
        $productData['stock_breakdown'] = $availabilityData['stock_breakdown'];
        $productData['booked_dates'] = $availabilityData['booked_dates'];

        return response()->json($productData);
    }

    // for auto complete @search field
    public function show(Request $request)
    {
        $availableProducts = Product::query()
            ->select('name')
            ->orderBy('name')
            ->get();

        return response()->json($availableProducts);
    }

    // for availibility product @form order
    public function getAvailableProducts(Request $request)
    {
        $params = $this->constructParamsFromRequest($request);
        $startDate = $params['startDate'];
        $endDate   = $params['endDate'];

        $products = Product::query()
            ->when($request->query('city'), fn($q) => $q->where('branch_id', $request->query('city')))
            // ->when($request->query('duration'), fn($q) =>
            //     $q->where('rent_periode', '>=', $request->query('duration'))
            // )
            ->whereRaw('
                (
                    COALESCE((
                        SELECT SUM(sz.quantity)
                        FROM sizes sz
                        WHERE sz.product_id = products.id
                    ), 0)
                    -
                    COALESCE((
                        SELECT COALESCE(SUM(oi.quantity), 0)
                        FROM order_items oi
                        JOIN orders o ON o.id = oi.order_id
                        WHERE oi.product_id = products.id
                        AND o.status IN (?, ?)
                        AND (
                            DATE(oi.estimated_delivery_date) <= DATE(?) AND
                            DATE(oi.estimated_return_date) >= DATE(?)
                        )
                    ), 0)
                ) > 0
            ', ['process', 'shipped', $endDate, $startDate])
            ->whereHas('sizes', fn($q) => $q->where('availability', true)) // Ensure at least one size is available
            ->with(['brand', 'sizes', 'types'])
            ->get();

        return response()->json($products);
    }

    private function constructParamsFromRequest(Request $request)
    {
        $scheduleFilters = HomeController::resolveScheduleFilters($request);
        $useByDateStr = $scheduleFilters['useByDate'];
        $duration = (int) $scheduleFilters['duration'];
        $shippingType = $scheduleFilters['shippingType'];

        $useByDate = Carbon::createFromFormat('d-m-Y', $useByDateStr);
        $startDate = $useByDate->copy();

        if ($shippingType) {
            $startDate = match ($shippingType) {
                'Next day' => $useByDate->copy()->subDays(2),
                'Same day' => $useByDate->copy()->subDay(),
                default => $useByDate->copy(),
            };
        }

        if ($startDate->lessThan(Carbon::today())) {
            $startDate = Carbon::today();
        }

        $endDate = $useByDate->copy()->addDays($duration);

        return [
            'startDate' => $startDate->format('Y-m-d'),
            'endDate'   => $endDate->format('Y-m-d'),
        ];
    }
}
