
package br.com.senac.BibliotecaManiaWeb.repository;

import br.com.senac.BibliotecaManiaWeb.model.Livro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LivroRepository extends JpaRepository<Livro, Integer>{
    // Método customizado para filtrar por nome do livro sem diferenciar maiúsculas/minúsculas
    List<Livro> findByNomeContainingIgnoreCase(String nome);
}
