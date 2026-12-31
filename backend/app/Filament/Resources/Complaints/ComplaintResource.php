<?php

namespace App\Filament\Resources\Complaints;

use App\Filament\Resources\Complaints\Pages\EditComplaint;
use App\Filament\Resources\Complaints\Pages\ListComplaints;
use App\Models\Complaint;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class ComplaintResource extends Resource
{
    protected static ?string $model = Complaint::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedChatBubbleLeftRight;

    protected static ?string $navigationLabel = 'Pengaduan Warga';

    protected static ?string $modelLabel = 'Pengaduan Warga';

    protected static ?string $pluralModelLabel = 'Pengaduan Warga';

    protected static string|UnitEnum|null $navigationGroup = 'Layanan Publik';

    protected static ?int $navigationSort = 1;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('ticket_code')
                ->label('Nomor Tiket')
                ->disabled(),
            TextInput::make('reporter_name')
                ->label('Nama Pelapor')
                ->required(),
            TextInput::make('hamlet_name')
                ->label('Asal Dusun')
                ->required(),
            TextInput::make('category')
                ->label('Kategori')
                ->required(),
            TextInput::make('phone')
                ->label('No. HP / WhatsApp'),
            Select::make('status')
                ->label('Status Penanganan')
                ->options([
                    'baru' => 'Baru',
                    'diproses' => 'Diproses',
                    'selesai' => 'Selesai',
                    'ditolak' => 'Ditolak',
                ])
                ->required(),
            TextInput::make('subject')
                ->label('Judul Laporan')
                ->required()
                ->columnSpanFull(),
            Textarea::make('message')
                ->label('Isi Pengaduan')
                ->rows(5)
                ->required()
                ->columnSpanFull(),
            Textarea::make('admin_notes')
                ->label('Catatan Tindak Lanjut Perangkat Desa')
                ->rows(4)
                ->columnSpanFull(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('ticket_code')->label('Tiket')->searchable()->sortable(),
                TextColumn::make('reporter_name')->label('Pelapor')->searchable(),
                TextColumn::make('hamlet_name')->label('Dusun')->sortable(),
                TextColumn::make('category')->label('Kategori')->sortable(),
                TextColumn::make('subject')->label('Judul')->limit(35)->searchable(),
                TextColumn::make('status')->label('Status')->badge()->sortable(),
                TextColumn::make('created_at')->label('Tanggal')->dateTime('d M Y H:i')->sortable(),
            ])
            ->defaultSort('created_at', 'desc')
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
            'index' => ListComplaints::route('/'),
            'edit' => EditComplaint::route('/{record}/edit'),
        ];
    }
}
