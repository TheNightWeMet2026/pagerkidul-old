<?php

namespace App\Filament\Resources\Posts;

use App\Filament\Resources\Posts\Pages\CreatePost;
use App\Filament\Resources\Posts\Pages\EditPost;
use App\Filament\Resources\Posts\Pages\ListPosts;
use App\Models\Post;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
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

class PostResource extends Resource
{
    protected static ?string $model = Post::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedNewspaper;

    protected static ?string $navigationLabel = 'Berita & Pengumuman';

    protected static ?string $modelLabel = 'Berita & Pengumuman';

    protected static ?string $pluralModelLabel = 'Berita & Pengumuman';

    protected static string|UnitEnum|null $navigationGroup = 'Konten Desa';

    protected static ?int $navigationSort = 7;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('title')
                ->label('Judul')
                ->required()
                ->maxLength(255)
                ->columnSpanFull(),
            TextInput::make('slug')
                ->label('Slug URL')
                ->required()
                ->unique(ignoreRecord: true)
                ->maxLength(255),
            Select::make('category')
                ->label('Kategori')
                ->options([
                    'pengumuman' => 'Pengumuman',
                    'layanan' => 'Layanan',
                    'kegiatan' => 'Kegiatan',
                ])
                ->default('pengumuman')
                ->required(),
            Textarea::make('excerpt')
                ->label('Ringkasan Singkat')
                ->rows(3)
                ->columnSpanFull(),
            Textarea::make('body')
                ->label('Isi Lengkap')
                ->required()
                ->rows(8)
                ->columnSpanFull(),
            FileUpload::make('cover_image')
                ->label('Gambar Sampul')
                ->image()
                ->disk('public')
                ->directory('posts')
                ->visibility('public')
                ->maxSize(3072),
            DateTimePicker::make('published_at')
                ->label('Tanggal Publikasi')
                ->default(now()),
            Toggle::make('is_published')
                ->label('Terbitkan ke Publik')
                ->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title')->label('Judul')->searchable()->limit(45),
                TextColumn::make('category')->label('Kategori')->badge()->sortable(),
                IconColumn::make('is_published')->label('Terbit')->boolean(),
                TextColumn::make('published_at')->label('Tanggal')->dateTime('d M Y')->sortable(),
            ])
            ->defaultSort('published_at', 'desc')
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
            'index' => ListPosts::route('/'),
            'create' => CreatePost::route('/create'),
            'edit' => EditPost::route('/{record}/edit'),
        ];
    }
}
