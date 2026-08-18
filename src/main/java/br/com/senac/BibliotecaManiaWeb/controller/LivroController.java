
package br.com.senac.BibliotecaManiaWeb.controller;

import br.com.senac.BibliotecaManiaWeb.model.Livro;
import br.com.senac.BibliotecaManiaWeb.repository.LivroRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/livros")
@CrossOrigin(origins = "*") // Permite requisições das páginas HTML/JS
public class LivroController {
    @Autowired
    private LivroRepository livroRepository;

    // 1. LISTAR TODOS OS LIVROS: GET http://localhost:8080/api/livros
    @GetMapping
    public List<Livro> listarTodos() {
        return livroRepository.findAll();
    }

    // 2. BUSCAR POR NOME: GET http://localhost:8080/api/livros/buscar?nome=O%20Monge
    @GetMapping("/buscar")
    public List<Livro> buscarPorNome(@RequestParam String nome) {
        return livroRepository.findByNomeContainingIgnoreCase(nome);
    }

    // 3. BUSCAR POR ID: GET http://localhost:8080/api/livros/1
    @GetMapping("/{id}")
    public ResponseEntity<Livro> buscarPorId(@PathVariable Integer id) {
        Optional<Livro> livro = livroRepository.findById(id);
        return livro.map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // 4. CADASTRAR NOVO LIVRO: POST http://localhost:8080/api/livros
    @PostMapping
    public ResponseEntity<Livro> cadastrar(@RequestBody Livro livro) {
        Livro novoLivro = livroRepository.save(livro);
        return ResponseEntity.ok(novoLivro);
    }

    // 5. ATUALIZAR LIVRO: PUT http://localhost:8080/api/livros/1
    @PutMapping("/{id}")
    public ResponseEntity<Livro> atualizar(@PathVariable Integer id, @RequestBody Livro livroAtualizado) {
        if (!livroRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        livroAtualizado.setId(id);
        Livro livroSalvo = livroRepository.save(livroAtualizado);
        return ResponseEntity.ok(livroSalvo);
    }

    // 6. DELETAR LIVRO: DELETE http://localhost:8080/api/livros/1
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Integer id) {
        if (!livroRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        livroRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
