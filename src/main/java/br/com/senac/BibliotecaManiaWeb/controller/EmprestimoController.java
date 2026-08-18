package br.com.senac.BibliotecaManiaWeb.controller;

import br.com.senac.BibliotecaManiaWeb.model.Emprestimo;
import br.com.senac.BibliotecaManiaWeb.repository.EmprestimoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/emprestimos")
@CrossOrigin(origins = "*")
public class EmprestimoController {

    @Autowired
    private EmprestimoRepository emprestimoRepository;

    @GetMapping
    public List<Emprestimo> listarTodos(
            @RequestParam(required = false) String nomeLivro) {

        if (nomeLivro != null && !nomeLivro.isBlank()) {
            return emprestimoRepository
                    .findByLivroNomeContainingIgnoreCase(nomeLivro);
        }

        return emprestimoRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Emprestimo> registrar(
            @RequestBody Emprestimo emprestimo) {

        Emprestimo novo = emprestimoRepository.save(emprestimo);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(novo);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(
            @PathVariable Integer id) {

        if (!emprestimoRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        emprestimoRepository.deleteById(id);

        return ResponseEntity.noContent().build();
    }
}