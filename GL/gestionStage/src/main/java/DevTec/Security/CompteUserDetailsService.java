
package DevTec.Security;

import DevTec.Classes.Compte;
import DevTec.Repository.CompteRepository;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CompteUserDetailsService implements UserDetailsService {

    private final CompteRepository repository;

    public CompteUserDetailsService(CompteRepository repository) {
        this.repository = repository;
    }

    @Override
    public UserDetails loadUserByUsername(String login)
            throws UsernameNotFoundException {

        Compte compte = repository.findByLogin(login)
                .orElseThrow(() ->
                    new UsernameNotFoundException(
                        "Compte introuvable"
                    ));

        if (compte.getRole() == null) {
            throw new UsernameNotFoundException(
                "Aucun rôle attribué à ce compte"
            );
        }

        return User.builder()
                .username(compte.getLogin())
                .password(compte.getMdp())
                .roles(compte.getRole().name())
                .build();
    }
}
