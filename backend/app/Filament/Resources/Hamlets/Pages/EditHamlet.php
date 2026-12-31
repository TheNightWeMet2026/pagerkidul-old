<?php

namespace App\Filament\Resources\Hamlets\Pages;

use App\Filament\Resources\Hamlets\HamletResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditHamlet extends EditRecord
{
    protected static string $resource = HamletResource::class;

    protected function getHeaderActions(): array
    {
        return [DeleteAction::make()];
    }
}
