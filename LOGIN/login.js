
import { API_URL } from '../JS/config.js';

// Obtener el formulario
const formulario = document.getElementById('formLogin');

// Evento para iniciar sesión
formulario.addEventListener('submit', async (e) => {

    e.preventDefault();

    // Capturar los datos del formulario
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {

        // Enviar solicitud al backend
        const respuesta = await fetch(`${API_URL}/usuarios/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const datos = await respuesta.json();

        // Verificar la respuesta del servidor
        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'Error al iniciar sesión');
        }

        // Guardar token JWT
        localStorage.setItem('token', datos.token);

        // Guardar información del usuario
        localStorage.setItem('usuario', JSON.stringify(datos.usuario));

        // Mostrar mensaje de éxito
        await Swal.fire({
            icon: 'success',
            title: '¡Bienvenido!',
            text: 'Inicio de sesión exitoso',
            confirmButtonText: 'Continuar'
        });

        // Redireccionar al módulo de productos
        window.location.href = '../PRODUCTOS';

    } catch (error) {

        // Mostrar mensaje de error
        Swal.fire({
            icon: 'error',
            title: 'Error de autenticación',
            text: error.message
        });

    }

});
