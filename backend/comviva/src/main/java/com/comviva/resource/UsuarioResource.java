package com.comviva.resource;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.comviva.dto.Atualizar;
import com.comviva.dto.Criar;
import com.comviva.dto.UsuarioRequestDTO;
import com.comviva.dto.UsuarioResponseDTO;
import com.comviva.dto.UsuarioUpdateDTO;
import com.comviva.security.UsuarioPrincipal;
import com.comviva.service.UsuarioService;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioResource {

    private final UsuarioService usuarioService;

    public UsuarioResource(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping("")
    public ResponseEntity<List<UsuarioResponseDTO>> getAllUsuarios(
            @RequestParam(required = false) String nome) {
        List<UsuarioResponseDTO> usuarios = usuarioService.findAllUsuarios();

        return ResponseEntity.ok(usuarios);
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioResponseDTO> getUsuarioLogado(
            @AuthenticationPrincipal UsuarioPrincipal usuario) {
        return ResponseEntity.ok(usuarioService.findUsuarioById(usuario.id()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> getUsuarioById(@PathVariable Long id, @AuthenticationPrincipal UsuarioPrincipal usuario) {
        validarProprioUsuario(id, usuario);
        return ResponseEntity.ok(usuarioService.findUsuarioById(id));
    }

    @PostMapping("")
    public ResponseEntity<Void> saveUsuario(@Validated(Criar.class) @RequestBody UsuarioRequestDTO usuarioRequestDTO) {
        usuarioService.createUsuario(usuarioRequestDTO);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/me")
    public ResponseEntity<Void> atualizarMeuPerfil( @AuthenticationPrincipal UsuarioPrincipal usuario,
         @Validated(Atualizar.class) @RequestBody UsuarioUpdateDTO usuarioUpdateDTO) {
        usuarioService.updateUsuario(usuario.id(),usuarioUpdateDTO);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Void> updateUsuario(
            @PathVariable Long id,
            @AuthenticationPrincipal UsuarioPrincipal usuario,
            @Validated(Atualizar.class) @RequestBody UsuarioUpdateDTO usuarioUpdateDTO) {

        validarProprioUsuario(id, usuario);
        usuarioService.updateUsuario(id, usuarioUpdateDTO);

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUsuario(@PathVariable Long id, @AuthenticationPrincipal UsuarioPrincipal usuario) {
        validarProprioUsuario(id, usuario);
        usuarioService.deactivateUsuario(id);
        return ResponseEntity.noContent().build();
    }

    private void validarProprioUsuario(Long id,UsuarioPrincipal usuario) {
        if (!id.equals(usuario.id())) {
            throw new AccessDeniedException("Você não possui permissão para acessar esta conta.");
        }
    }
}
