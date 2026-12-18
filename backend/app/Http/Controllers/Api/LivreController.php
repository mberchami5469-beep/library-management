<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\LivreService;
use App\DTOs\Livre\CreateLivreDTO;
use App\Http\Requests\Livre\StoreLivreRequest;
use App\Http\Resources\LivreResource;
use Illuminate\Http\JsonResponse;
use App\DTOs\Livre\UpdateLivreDTO;
use App\Http\Requests\Livre\UpdateLivreRequest;
use Illuminate\Http\Response;

class LivreController extends Controller
{
    public function __construct(
        private LivreService $livreService
    ) {}

    public function index(): JsonResponse
    {
        $livres = $this->livreService->getAll();

        return response()->json($livres, 200);
    }

    public function show(int $id): JsonResponse
    {
        $livre = $this->livreService->getById($id);

        return response()->json($livre, 200);
    }
     public function store(StoreLivreRequest $request): JsonResponse
    {
        $data = $request->validated();

        $dto = new CreateLivreDTO(
            titre: $data['titre'],
            auteur: $data['auteur'],
            prix: (float) $data['prix'],
            quantite: (int) $data['quantite']
        );

        $livre = $this->livreService->create($dto);

        return (new LivreResource($livre))
            ->response()
            ->setStatusCode(201);
    }
    public function update(
    UpdateLivreRequest $request,
    int $id
): JsonResponse {
    $data = $request->validated();

    $dto = new UpdateLivreDTO(
        titre: $data['titre'] ?? null,
        auteur: $data['auteur'] ?? null,
        prix: array_key_exists('prix', $data)
            ? (float) $data['prix']
            : null,
        quantite: array_key_exists('quantite', $data)
            ? (int) $data['quantite']
            : null
    );

    $livre = $this->livreService->update($id, $dto);

    return (new LivreResource($livre))->response();
}

public function destroy(int $id): Response
{
    $this->livreService->delete($id);

    return response()->noContent();
}

}
