
const API_URL = "http://127.0.0.1:8000/api/livres";

const booksTableBody = document.getElementById("booksTableBody");
const bookForm = document.getElementById("bookForm");
const bookFormCard = document.getElementById("bookFormCard");
const addBookBtn = document.getElementById("addBookBtn");
const cancelBtn = document.getElementById("cancelBtn");
const message = document.getElementById("message");
const formTitle = document.getElementById("formTitle");
const saveBtn = document.getElementById("saveBtn");

function showMessage(text, type = "success") {
    message.textContent = text;
    message.className = `alert alert-${type}`;
}

function hideMessage() {
    message.textContent = "";
    message.className = "alert d-none";
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    if (response.status === 204) {
        return null;
    }

    const data = await response.json();

    if (!response.ok) {
        let errorMessage = data.message || "Une erreur est survenue.";

        if (data.errors) {
            errorMessage = Object.values(data.errors)
                .flat()
                .join(" ");
        }

        throw new Error(errorMessage);
    }

    return data;
}

async function loadBooks() {
    booksTableBody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center">
                Chargement...
            </td>
        </tr>
    `;

    try {
       const result = await apiRequest(API_URL);
const books = Array.isArray(result) ? result : (result.data || []);

        booksTableBody.innerHTML = "";

        if (books.length === 0) {
            booksTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted">
                        Aucun livre disponible.
                    </td>
                </tr>
            `;
            return;
        }

        books.forEach(book => {
            const row = document.createElement("tr");

            const values = [
                book.id,
                book.titre,
                book.auteur,
                book.prix,
                book.quantite
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actionsCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Modifier";
            editButton.className = "btn btn-sm btn-warning action-btn";
            editButton.addEventListener("click", () => editBook(book));

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Supprimer";
            deleteButton.className = "btn btn-sm btn-danger";
            deleteButton.addEventListener("click", () => deleteBook(book.id));

            actionsCell.appendChild(editButton);
            actionsCell.appendChild(deleteButton);
            row.appendChild(actionsCell);

            booksTableBody.appendChild(row);
        });

    } catch (error) {
        booksTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    Impossible de charger les livres.
                </td>
            </tr>
        `;

        showMessage(error.message, "danger");
    }
}

addBookBtn.addEventListener("click", () => {
    bookForm.reset();
    document.getElementById("bookId").value = "";
    formTitle.textContent = "Ajouter un livre";
    saveBtn.textContent = "Enregistrer";
    bookFormCard.classList.remove("d-none");
    hideMessage();
});

cancelBtn.addEventListener("click", () => {
    bookForm.reset();
    bookFormCard.classList.add("d-none");
    hideMessage();
});

bookForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideMessage();

    const id = document.getElementById("bookId").value;

    const book = {
        titre: document.getElementById("titre").value.trim(),
        auteur: document.getElementById("auteur").value.trim(),
        prix: Number(document.getElementById("prix").value),
        quantite: Number(document.getElementById("quantite").value)
    };

    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? "PUT" : "POST";

    saveBtn.disabled = true;

    try {
        await apiRequest(url, {
            method: method,
            body: JSON.stringify(book)
        });

        showMessage(
            id ? "Livre modifié avec succès." : "Livre ajouté avec succès.",
            "success"
        );

        bookForm.reset();
        bookFormCard.classList.add("d-none");

        await loadBooks();

    } catch (error) {
        showMessage(error.message, "danger");
    } finally {
        saveBtn.disabled = false;
    }
});

function editBook(book) {
    document.getElementById("bookId").value = book.id;
    document.getElementById("titre").value = book.titre;
    document.getElementById("auteur").value = book.auteur;
    document.getElementById("prix").value = book.prix;
    document.getElementById("quantite").value = book.quantite;

    formTitle.textContent = "Modifier un livre";
    saveBtn.textContent = "Enregistrer les modifications";

    bookFormCard.classList.remove("d-none");
    bookFormCard.scrollIntoView({ behavior: "smooth" });

    hideMessage();
}

async function deleteBook(id) {
    const confirmation = confirm(
        "Voulez-vous vraiment supprimer ce livre ?"
    );

    if (!confirmation) {
        return;
    }

    hideMessage();

    try {
        await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        showMessage("Livre supprimé avec succès.", "success");
        await loadBooks();

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

loadBooks();
