<?php

namespace App\Filament\Resources\Banners\Pages;

use App\Filament\Resources\Banners\BannerResource;
use App\Models\Banner;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\CreateRecord;

class CreateBanner extends CreateRecord
{
    protected static string $resource = BannerResource::class;

    protected function beforeCreate(): void
    {
        if (Banner::count() >= 4) {
            Notification::make()
                ->danger()
                ->title('Maximum category banner limit reached')
                ->body('You can only create up to 4 category banner cards. Please edit or delete an existing card.')
                ->send();

            $this->halt();
        }
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}
