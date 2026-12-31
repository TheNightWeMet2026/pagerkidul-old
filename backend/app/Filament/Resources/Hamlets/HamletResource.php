<?php

namespace App\Filament\Resources\Hamlets;

use App\Filament\Resources\Hamlets\Pages\CreateHamlet;
use App\Filament\Resources\Hamlets\Pages\EditHamlet;
use App\Filament\Resources\Hamlets\Pages\ListHamlets;
use App\Models\Hamlet;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class HamletResource extends Resource
{
    protected static ?string $model = Hamlet::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedMapPin;

    protected static ?string $navigationLabel = 'Wilayah Dusun';

    protected static ?string $modelLabel = 'Wilayah Dusun';

    protected static ?string $pluralModelLabel = 'Wilayah Dusun';

    protected static string|UnitEnum|null $navigationGroup = 'Konten Desa';

    protected static ?int $navigationSort = 6;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('code')
                ->label('Kode Dusun')
                ->placeholder('Dusun 01')
                ->required()
                ->maxLength(30),
            TextInput::make('name')
                ->label('Nama Dusun')
                ->placeholder('Dusun Krajan')
                ->required()
                ->maxLength(255),
            TextInput::make('head_name')
                ->label('Nama Kepala Dusun')
                ->required()
                ->maxLength(255),
            FileUpload::make('head_photo')
                ->label('Foto Kepala Dusun')
                ->image()
                ->disk('public')
                ->directory('hamlets')
                ->visibility('public')
                ->maxSize(2048),
            TextInput::make('area_ha')
                ->label('Luas Wilayah')
                ->placeholder('Contoh: 245 Ha')
                ->maxLength(60),
            TextInput::make('rt_rw')
                ->label('Jumlah RT / RW')
                ->placeholder('Contoh: 6 RT / 2 RW')
                ->maxLength(60),
            TextInput::make('population_kk')
                ->label('Jumlah Penduduk / KK')
                ->placeholder('Contoh: 680 Jiwa / 210 KK')
                ->maxLength(80),
            Textarea::make('description')
                ->label('Profil & Batas Wilayah')
                ->rows(4)
                ->columnSpanFull(),
            TextInput::make('sort_order')
                ->label('Urutan')
                ->numeric()
                ->default(0)
                ->minValue(0),
            Toggle::make('is_active')
                ->label('Aktif')
                ->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('code')->label('Kode')->sortable()->searchable(),
                TextColumn::make('name')->label('Dusun')->sortable()->searchable(),
                TextColumn::make('head_name')->label('Kepala Dusun')->searchable(),
                TextColumn::make('area_ha')->label('Luas')->placeholder('Menyusul'),
                TextColumn::make('rt_rw')->label('RT/RW')->placeholder('Menyusul'),
                TextColumn::make('population_kk')->label('Penduduk/KK')->placeholder('Menyusul'),
                IconColumn::make('is_active')->label('Aktif')->boolean(),
            ])
            ->defaultSort('sort_order')
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListHamlets::route('/'),
            'create' => CreateHamlet::route('/create'),
            'edit' => EditHamlet::route('/{record}/edit'),
        ];
    }
}
