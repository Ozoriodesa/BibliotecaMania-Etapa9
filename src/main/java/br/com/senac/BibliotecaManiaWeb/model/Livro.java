package br.com.senac.BibliotecaManiaWeb.model;

import jakarta.persistence.*;

@Entity
@Table(name = "livros")
public class Livro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String nome;
    private String autor;
    private Integer ano;
    private String editora;

    // Construtor vazio
    public Livro() {
    }

    // Construtor com parâmetros
    public Livro(Integer id, String nome, String autor, Integer ano, String editora) {
        this.id = id;
        this.nome = nome;
        this.autor = autor;
        this.ano = ano;
        this.editora = editora;
    }

    // Getters e Setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getAutor() {
        return autor;
    }

    public void setAutor(String autor) {
        this.autor = autor;
    }

    public Integer getAno() {
        return ano;
    }

    public void setAno(Integer ano) {
        this.ano = ano;
    }

    public String getEditora() {
        return editora;
    }

    public void setEditora(String editora) {
        this.editora = editora;
    }
}