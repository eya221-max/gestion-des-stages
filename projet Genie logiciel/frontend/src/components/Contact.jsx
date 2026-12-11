import React from 'react';
import './Contact.css';

const Contact = () => {
  return (
    <main className="contact-page" id="contact">
      <header className="contact-header">
        <span className="eyebrow">Contact</span>
        <h1>Contactez-nous</h1>
        <p>
          Une question sur les stages, les candidatures ou le parcours étudiant ?
          Notre équipe est à votre écoute pour vous accompagner.
        </p>
      </header>

      <div className="contact-container">
        <form className="contact-form">
          <h2>Envoyez-nous un message</h2>

          <label htmlFor="nom">Nom complet</label>
          <input id="nom" type="text" name="nom" placeholder="Votre nom et prénom" required />

          <label htmlFor="email">Adresse e-mail</label>
          <input id="email" type="email" name="email" placeholder="exemple@email.com" required />

          <label htmlFor="sujet">Sujet</label>
          <input id="sujet" type="text" name="sujet" placeholder="Sujet de votre demande" required />

          <label htmlFor="message">Message</label>
          <textarea id="message" name="message" placeholder="Écrivez votre message..." rows="5" required />

          <button type="submit">Envoyer le message</button>
        </form>

        <aside className="contact-info">
          <h2>Nos coordonnées</h2>
          <p>
            Contactez notre équipe pour toute question concernant la gestion des stages,
            les candidatures ou le suivi de votre parcours.
          </p>

          <div className="contact-item">
            <strong>E-mail</strong>
            <p>contact@devtec.com</p>
          </div>

          <div className="contact-item">
            <strong>Téléphone</strong>
            <p>+216 50 123 456</p>
          </div>

          <div className="contact-item">
            <strong>Adresse</strong>
            <p>Sfax,route gremda</p>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default Contact;