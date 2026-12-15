<?php

namespace App\Filament\Resources\Banners\Schemas;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class BannerForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('title')
                    ->label('Card Title')
                    ->maxLength(255)
                    ->nullable()
                    ->helperText('Optional display title. Falls back to the selected Product Type name if left blank.'),
                Select::make('type_id')
                    ->label('Product Type')
                    ->relationship('type', 'name')
                    ->searchable()
                    ->preload()
                    ->required()
                    ->helperText('Clicking this category banner card filters the catalog by this Product Type.')
                    ->createOptionForm([
                        TextInput::make('name')
                            ->label('Type Name')
                            ->required(),
                        Textarea::make('desc')
                            ->label('Description')->nullable(),
                    ]),
                FileUpload::make('images')
                    ->label('Card Image')
                    ->image()
                    ->multiple()
                    ->maxFiles(1)
                    ->reorderable(false)
                    ->required()
                    ->maxSize(config('constants.images.max_size'))
                    ->acceptedFileTypes(config('constants.images.accepted_types'))
                    ->helperText('Upload 1 image for this category card (max ' . (config('constants.images.max_size') / 1000) . 'MB). Up to 4 category banner cards can exist.')
                    ->disk('public')
                    ->directory('banners')
                    ->imageEditor()
                    ->imageEditorAspectRatios(['1:1', '4:3', '3:4', '16:9']),
                Toggle::make('is_active')
                    ->label('Active')
                    ->default(true),
            ]);
    }
}
