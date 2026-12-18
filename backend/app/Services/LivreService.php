<?php

namespace App\Services;
use App\Models\Livre;
use App\DTOs\Livre\CreateLivreDTO;
use App\DTOs\Livre\UpdateLivreDTO;
class LivreService
{
      public function getAll()
    {
        return Livre::all();
    }

    public function getById(int $id): Livre
    {
        return Livre::findOrFail($id);
    }
    /**
     * Create a new class instance.
     */
    public function create(CreateLivreDTO $dto): Livre
    {
        return Livre::create($dto->toArray());
    }

public function update(int $id, UpdateLivreDTO $dto): Livre
{
    $livre = $this->getById($id);

    $livre->update($dto->toArray());

    return $livre->refresh();
}

public function delete(int $id): void
{
    $livre = $this->getById($id);

    $livre->delete();
}

}
