package DevTec.Service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import DevTec.Classes.Compte;
import DevTec.Classes.Mentor;
import DevTec.Classes.AgentRH;
import DevTec.Classes.Role;

import DevTec.Repository.AgentRHRepository;
import DevTec.Repository.CompteRepository;
import DevTec.Repository.MentorRepository;

@Service
@Transactional
public class CompteService {

    private final CompteRepository repository;
    private final MentorRepository mentorRepository;
    private final AgentRHRepository agentRHRepository;

    private final BCryptPasswordEncoder encoder =
            new BCryptPasswordEncoder();

    @Autowired
    public CompteService(
            CompteRepository repository,
            MentorRepository mentorRepository,
            AgentRHRepository agentRHRepository) {

        this.repository = repository;
        this.mentorRepository = mentorRepository;
        this.agentRHRepository = agentRHRepository;
    }

    // 1. Ajouter un compte

    public Compte ajouterCompte(Compte c) {

        if (c.getRole() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le rôle est obligatoire");
        }

        if (c.getMdp() == null || c.getMdp().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le mot de passe est obligatoire");
        }

        if (c.getLogin() == null || c.getLogin().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le login est obligatoire");
        }

        if (repository.existsByLogin(c.getLogin())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ce login existe déjà");
        }

        if (c.getId() != null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "L'identifiant du compte doit être généré automatiquement");
        }

        // Vérifier la spécialité uniquement pour le Mentor

        if (c.getRole() == Role.MENTOR &&
                (c.getSpecialite() == null ||
                 c.getSpecialite().isBlank())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La spécialité est obligatoire pour le Mentor");
        }

        // Récupérer la spécialité avant l'enregistrement

        String specialite = c.getRole() == Role.MENTOR
                ? c.getSpecialite().trim()
                : null;

        // Crypter le mot de passe

        c.setMdp(encoder.encode(c.getMdp()));

        // Enregistrer le compte

        Compte compteEnregistre = repository.save(c);

        // Création automatique du profil Mentor

        if (compteEnregistre.getRole() == Role.MENTOR) {

            Mentor mentor = new Mentor();

            mentor.setNom(compteEnregistre.getLogin());

            mentor.setSpecialite(specialite);

            mentor.setCompte(compteEnregistre);

            mentorRepository.save(mentor);
        }

        // Création automatique du profil Agent RH

        else if (compteEnregistre.getRole() == Role.AGENT_RH) {

            AgentRH agentRH = new AgentRH();

            agentRH.setNom(compteEnregistre.getLogin());

            agentRH.setCompte(compteEnregistre);

            agentRHRepository.save(agentRH);
        }

        return compteEnregistre;
    }

    // 2. Afficher tous les comptes

    public List<Compte> getAllComptes() {

        return repository.findAll();
    }

    // 3. Chercher un compte par ID

    public Compte getCompteById(Long id) {

        return repository.findById(id).orElse(null);
    }

    // 4. Modifier un compte

    public Compte modifierCompte(Long id, Compte c) {

        Compte ancien = repository.findById(id)

                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Compte introuvable"));

        // Modifier le login seulement s'il est fourni

        if (c.getLogin() != null && !c.getLogin().isBlank()) {

            if (!c.getLogin().equals(ancien.getLogin())
                    && repository.existsByLogin(c.getLogin())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Ce login existe déjà");
            }

            ancien.setLogin(c.getLogin());
        }

        // Modifier le mot de passe s'il est fourni

        if (c.getMdp() != null && !c.getMdp().isBlank()) {

            ancien.setMdp(encoder.encode(c.getMdp()));
        }

        // Empêcher le changement direct du rôle

        if (c.getRole() != null
                && c.getRole() != ancien.getRole()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le changement de rôle nécessite une réaffectation du profil");
        }

        return repository.save(ancien);
    }

    // 5. Supprimer un compte

    public void supprimerCompte(Long id) {

        if (!repository.existsById(id)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Compte introuvable");
        }

        if (mentorRepository.existsByCompteId(id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ce compte est associé à un Mentor");
        }

        if (agentRHRepository.existsByCompteId(id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ce compte est associé à un Agent RH");
        }

        repository.deleteById(id);
    }

    // 6. Vérifier la connexion

    public Compte verifierConnexion(String login, String mdp) {

        Compte compte = repository.findByLogin(login)

                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Login ou mot de passe incorrect"));

        if (mdp == null
                || !encoder.matches(mdp, compte.getMdp())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Login ou mot de passe incorrect");
        }

        return compte;
    }
}