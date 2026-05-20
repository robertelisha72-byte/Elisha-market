// Base de données simulée
let produits = [
    { id: 1, nom: "Riz 5kg", prix: 3500, stock: 50, image: "https://via.placeholder.com/150?text=Riz" },
    { id: 2, nom: "Huile 1L", prix: 1200, stock: 30, image: "https://via.placeholder.com/150?text=Huile" },
    { id: 3, nom: "Sucre 1kg", prix: 800, stock: 40, image: "https://via.placeholder.com/150?text=Sucre" },
    { id: 4, nom: "Lait 1L", prix: 600, stock: 25, image: "https://via.placeholder.com/150?text=Lait" },
    { id: 5, nom: "Pain", prix: 300, stock: 100, image: "https://via.placeholder.com/150?text=Pain" },
    { id: 6, nom: "Oeufs (12)", prix: 1500, stock: 20, image: "https://via.placeholder.com/150?text=Oeufs" }
];

let panier = JSON.parse(localStorage.getItem('panier')) || [];
let utilisateurs = JSON.parse(localStorage.getItem('utilisateurs')) || [
    { id: 1, nom: "Robert", email: "robert@elishamarket.com", role: "admin", motDePasse: "admin123" },
    { id: 2, nom: "Jean", email: "jean@email.com", role: "client", motDePasse: "client123" }
];
let sessionUtilisateur = JSON.parse(sessionStorage.getItem('session')) || null;

// Sauvegarder le panier
function sauvegarderPanier() {
    localStorage.setItem('panier', JSON.stringify(panier));
}

// Ajouter au panier
function ajouterAuPanier(id) {
    const produit = produits.find(p => p.id === id);
    if (!produit) return;
    
    const existant = panier.find(item => item.id === id);
    if (existant) {
        existant.quantite++;
    } else {
        panier.push({ ...produit, quantite: 1 });
    }
    sauvegarderPanier();
    afficherMessage("Produit ajouté au panier !", "success");
    if (typeof afficherPanier === 'function') afficherPanier();
}

// Retirer du panier
function retirerDuPanier(id) {
    panier = panier.filter(item => item.id !== id);
    sauvegarderPanier();
    afficherMessage("Produit retiré du panier", "success");
    if (typeof afficherPanier === 'function') afficherPanier();
}

// Modifier quantité
function modifierQuantite(id, delta) {
    const item = panier.find(i => i.id === id);
    if (item) {
        item.quantite += delta;
        if (item.quantite <= 0) {
            retirerDuPanier(id);
        } else {
            sauvegarderPanier();
            if (typeof afficherPanier === 'function') afficherPanier();
        }
    }
}

// Calculer total panier
function calculerTotal() {
    return panier.reduce((total, item) => total + (item.prix * item.quantite), 0);
}

// Afficher message
function afficherMessage(msg, type) {
    const container = document.querySelector('.container');
    if (!container) return;
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = msg;
    container.insertBefore(alertDiv, container.firstChild);
    
    setTimeout(() => alertDiv.remove(), 3000);
}

// Traiter paiement
function traiterPaiement() {
    if (panier.length === 0) {
        afficherMessage("Votre panier est vide !", "error");
        return false;
    }
    
    const total = calculerTotal();
    afficherMessage(`Paiement de ${total} FCFA effectué avec succès !`, "success");
    panier = [];
    sauvegarderPanier();
    if (typeof afficherPanier === 'function') afficherPanier();
    return true;
}

// Navigation
function naviguerVers(page) {
    window.location.href = page;
}

// Vérifier si admin
function estAdmin() {
    return sessionUtilisateur && sessionUtilisateur.role === "admin";
}

// Déconnexion
function deconnexion() {
    sessionStorage.removeItem('session');
    sessionUtilisateur = null;
    afficherMessage("Déconnecté avec succès", "success");
    setTimeout(() => naviguerVers('index.html'), 1000);
}

// Initialiser selon la page
document.addEventListener('DOMContentLoaded', function() {
    // Mettre à jour l'affichage de la session
    const sessionSpan = document.getElementById('session-user');
    if (sessionSpan && sessionUtilisateur) {
        sessionSpan.textContent = `👤 ${sessionUtilisateur.nom}`;
    }
    
    const deconnexionBtn = document.getElementById('btn-deconnexion');
    if (deconnexionBtn) {
        deconnexionBtn.addEventListener('click', deconnexion);
    }
    
    // Page spécifique: connexion
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            const user = utilisateurs.find(u => u.email === email && u.motDePasse === password);
            if (user) {
                sessionUtilisateur = user;
                sessionStorage.setItem('session', JSON.stringify(user));
                afficherMessage(`Bienvenue ${user.nom} !`, "success");
                setTimeout(() => naviguerVers('index.html'), 1000);
            } else {
                afficherMessage("Email ou mot de passe incorrect", "error");
            }
        });
    }
    
    // Page produits
    if (window.location.pathname.includes('produits.html')) {
        afficherProduits();
    }
    
    // Page panier
    if (window.location.pathname.includes('panier.html')) {
        afficherPanier();
    }
    
    // Page paiement
    const paiementBtn = document.getElementById('btn-paiement');
    if (paiementBtn) {
        paiementBtn.addEventListener('click', function() {
            if (traiterPaiement()) {
                setTimeout(() => naviguerVers('facture.html'), 1500);
            }
        });
    }
    
    // Page admin Robert
    if (window.location.pathname.includes('admin-robert.html')) {
        if (!estAdmin()) {
            afficherMessage("Accès réservé aux administrateurs", "error");
            setTimeout(() => naviguerVers('connexion.html'), 1500);
        }
    }
    
    // Page facture
    if (window.location.pathname.includes('facture.html')) {
        afficherFacture();
    }
    
    // Contact form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            afficherMessage("Message envoyé ! Nous vous répondrons bientôt.", "success");
            contactForm.reset();
        });
    }
});

function afficherProduits() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    produits.forEach(produit => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${produit.image}" alt="${produit.nom}">
            <h3>${produit.nom}</h3>
            <p class="product-price">${produit.prix} FCFA</p>
            <p>Stock: ${produit.stock}</p>
            <button class="btn" onclick="ajouterAuPanier(${produit.id})">Ajouter au panier</button>
        `;
        grid.appendChild(card);
    });
}

function afficherPanier() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    if (!cartItems) return;
    
    if (panier.length === 0) {
        cartItems.innerHTML = '<p>Votre panier est vide</p>';
        cartTotal.innerHTML = 'Total: 0 FCFA';
        return;
    }
    
    cartItems.innerHTML = '';
    panier.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div>
                <strong>${item.nom}</strong><br>
                ${item.prix} FCFA x ${item.quantite}
            </div>
            <div>
                <button class="btn" onclick="modifierQuantite(${item.id}, -1)">-</button>
                <span>${item.quantite}</span>
                <button class="btn" onclick="modifierQuantite(${item.id}, 1)">+</button>
                <button class="btn btn-danger" onclick="retirerDuPanier(${item.id})">🗑</button>
            </div>
        `;
        cartItems.appendChild(div);
    });
    
    cartTotal.innerHTML = `Total: ${calculerTotal()} FCFA`;
}

function afficherFacture() {
    const factureDiv = document.getElementById('facture-details');
    if (!factureDiv) return;
    
    const total = calculerTotal();
    const date = new Date().toLocaleString();
    
    factureDiv.innerHTML = `
        <h2>ELISHA MARKET</h2>
        <p>Date: ${date}</p>
        <table class="admin-table">
            <tr><th>Produit</th><th>Quantité</th><th>Prix unitaire</th><th>Total</th></tr>
            ${panier.map(item => `
                <tr>
                    <td>${item.nom}</td>
                    <td>${item.quantite}</td>
                    <td>${item.prix} FCFA</td>
                    <td>${item.prix * item.quantite} FCFA</td>
                </tr>
            `).join('')}
        </table>
        <h3>Total à payer: ${total} FCFA</h3>
        <p>Merci pour votre achat chez ELISHA MARKET !</p>
    `;
}