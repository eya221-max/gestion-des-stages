package DevTec.Service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    // 1. Email automatique d'acceptation
    public void envoyerAcceptation(
            String email,
            String nomCandidat,
            String titreProjet) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo("jarrayaeya221@gmail.com");

        message.setSubject(
                "Acceptation de candidature - DevTec");

        message.setText(
                "Bonjour " + nomCandidat + ",\n\n"
                + "Nous avons le plaisir de vous informer que "
                + "votre candidature pour le projet de stage « "
                + titreProjet
                + " » a été acceptée.\n\n"
                + "Vos compétences correspondent aux exigences "
                + "du projet sélectionné.\n\n"
                + "Félicitations et bienvenue chez DevTec !\n\n"
                + "Cordialement,\n"
                + "Service RH - DevTec"
        );

        mailSender.send(message);
    }

    // 2. Email de refus pour compétences incompatibles
    public void envoyerRefus(
            String email,
            String nomCandidat,
            String titreProjet) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo("jarrayaeya221@gmail.com");

        message.setSubject(
                "Réponse à votre candidature - DevTec");

        message.setText(
                "Bonjour " + nomCandidat + ",\n\n"
                + "Nous sommes désolés de vous informer que "
                + "votre candidature pour le projet de stage « "
                + titreProjet
                + " » n'a pas été retenue.\n\n"
                + "Vos compétences ne correspondent pas "
                + "aux compétences exigées par ce projet.\n\n"
                + "Nous vous remercions pour votre intérêt "
                + "et vous souhaitons une bonne continuation.\n\n"
                + "Cordialement,\n"
                + "Service RH - DevTec"
        );

        mailSender.send(message);
    }

    // 3. Email de refus pour niveau incompatible
    public void envoyerRefusNiveau(
            String email,
            String nomCandidat,
            String titreProjet) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo("jarrayaeya221@gmail.com");

        message.setSubject(
                "Réponse à votre candidature - DevTec");

        message.setText(
                "Bonjour " + nomCandidat + ",\n\n"
                + "Nous sommes désolés de vous informer que "
                + "votre candidature pour le projet « "
                + titreProjet
                + " » n'a pas été retenue.\n\n"
                + "Votre niveau d'études ne correspond pas "
                + "aux niveaux souhaités pour ce projet.\n\n"
                + "Nous vous remercions pour votre intérêt.\n\n"
                + "Cordialement,\n"
                + "Service RH - DevTec"
        );

        mailSender.send(message);
    }

    // 4. Email de refus pour places saturées
    public void envoyerRefusPlaces(
            String email,
            String nomCandidat,
            String titreProjet) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo("jarrayaeya221@gmail.com");

        message.setSubject(
                "Réponse à votre candidature - DevTec");

        message.setText(
                "Bonjour " + nomCandidat + ",\n\n"
                + "Nous sommes désolés de vous informer que "
                + "votre candidature pour le projet de stage « "
                + titreProjet
                + " » n'a pas été retenue.\n\n"
                + "Bien que votre profil corresponde aux "
                + "critères du projet, toutes les places "
                + "disponibles sont actuellement occupées.\n\n"
                + "Nous vous remercions pour votre intérêt "
                + "et vous invitons à consulter nos autres "
                + "offres de stage.\n\n"
                + "Cordialement,\n"
                + "Service RH - DevTec"
        );

        mailSender.send(message);
    }
}