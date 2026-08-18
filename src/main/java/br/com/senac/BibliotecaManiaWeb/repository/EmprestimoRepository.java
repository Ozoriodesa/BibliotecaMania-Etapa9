package br.com.senac.BibliotecaManiaWeb.repository;

import br.com.senac.BibliotecaManiaWeb.model.Emprestimo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmprestimoRepository extends JpaRepository<Emprestimo, Integer> {

    // Busca direta na String 'livro' da classe Emprestimo
    List<Emprestimo> findByLivroNomeContainingIgnoreCase(String nomeLivro);
    
}