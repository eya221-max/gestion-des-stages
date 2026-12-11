import React from 'react';
import { BarChart3, Briefcase, CheckCircle } from 'lucide-react';
import './Service.css';

const services = [
  {
    number: '01',
    title: 'Gestion des stages',
    description: 'Organisez les offres, suivez les candidatures et centralisez les demandes de manière claire.',
    icon: Briefcase,
  },
  {
    number: '02',
    title: 'Suivi étudiant',
    description: 'Accédez au parcours de chaque étudiant avec un accompagnement simple et transparent.',
    icon: BarChart3,
  },
  {
    number: '03',
    title: 'Évaluation finale',
    description: 'Validez les performances, les compétences et la progression avec des outils efficaces.',
    icon: CheckCircle,
  },
];

const Service = () => {
  return (
    <div className="services-page" id="services">
      <header className="services-header">
        <span className="eyebrow">DevTec services</span>
        <h1>Chaque étape de votre parcours, <span>mieux accompagnée.</span></h1>
        <p>
          Nous aidons les étudiants et les entreprises à gérer les stages, les candidatures,
          puis les évaluations avec une expérience claire, rapide et fiable.
        </p>
      </header>

      <section className="services-grid" aria-label="Nos services">
        {services.map(({ number, title, description, icon: Icon }) => (
          <article key={title} className="service-card">
            <div className="service-card-top">
              <span className="service-icon" aria-hidden="true">
                <Icon size={24} strokeWidth={1.8} />
              </span>
              <span className="service-number" aria-hidden="true">{number}</span>
            </div>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </section>
    </div>
  );
};

export default Service;