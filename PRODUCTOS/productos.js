
import { API_URL } from '../JS/config.js';

// Obtener el token almacenado
const token = localStorage.getItem('token');

// Obtener elementos del HTML
const tablaProductos = document.getElementById('tablaProductos');
const nombreUsuario = document.getElementById('nombreUsuario');
const btnCerrarSesion = document.getElementById('btnCerrarSesion');
const btnNuevoProducto = document.getElementById('btnNuevoProducto');

// Cargar el contenido del modal
async function cargarModal() {

    const respuesta = await fetch('./modalProductos.html');

    if (!respuesta.ok) {
        throw new Error('No se pudo cargar el formulario de productos');
    }

    return await respuesta.text();
}

// Consultar productos
async function listarProductos() {

    try {

        const respuesta = await fetch(`${API_URL}/productos`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'Error al consultar productos');
        }

        tablaProductos.innerHTML = '';

        if (datos.length === 0) {

            tablaProductos.innerHTML = `
                <tr>
                    <td colspan="4" class="text-center">
                        No hay productos registrados.
                    </td>
                </tr>
            `;

            return;
        }

        // Crear una fila por cada producto
        datos.forEach(producto => {

            const fila = document.createElement('tr');

            const celdaNombre = document.createElement('td');
            celdaNombre.textContent = producto.nombre;

            const celdaDescripcion = document.createElement('td');
            celdaDescripcion.textContent = producto.descripcion || '';

            const celdaPrecio = document.createElement('td');
            celdaPrecio.textContent = Number(producto.precio).toLocaleString('es-PY');

            const celdaAcciones = document.createElement('td');

            // Botón modificar
            const btnModificar = document.createElement('button');

            btnModificar.textContent = 'Modificar';
            btnModificar.className = 'btn btn-warning btn-sm me-2';

            btnModificar.addEventListener('click', () => {
                abrirModalProducto(producto);
            });

            // Botón eliminar
            const btnEliminar = document.createElement('button');

            btnEliminar.textContent = 'Eliminar';
            btnEliminar.className = 'btn btn-danger btn-sm';

            btnEliminar.addEventListener('click', () => {
                eliminarProducto(producto._id);
            });

            celdaAcciones.appendChild(btnModificar);
            celdaAcciones.appendChild(btnEliminar);

            fila.appendChild(celdaNombre);
            fila.appendChild(celdaDescripcion);
            fila.appendChild(celdaPrecio);
            fila.appendChild(celdaAcciones);

            tablaProductos.appendChild(fila);

        });

    } catch (error) {

        console.error('Error:', error);

        tablaProductos.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-danger">
                    ${error.message}
                </td>
            </tr>
        `;

    }

}

// Abrir modal para registrar o modificar
async function abrirModalProducto(producto = null) {

    try {

        const contenidoModal = await cargarModal();
        const esEdicion = producto !== null;
        const resultado = await Swal.fire({

            title: esEdicion ? 'Modificar producto' : 'Nuevo producto',
            html: contenidoModal,
            width: '600px',
            showCancelButton: true,
            confirmButtonText: esEdicion ? 'Guardar cambios' : 'Registrar',
            cancelButtonText: 'Cancelar',
            focusConfirm: false,

            didOpen: () => {

                // Si es modificación, cargar los datos existentes
                if (esEdicion) {

                    document.getElementById('nombre').value = producto.nombre;
                    document.getElementById('descripcion').value = producto.descripcion || '';
                    document.getElementById('precio').value = producto.precio;

                }

            },

            preConfirm: () => {

                const nombre = document.getElementById('nombre').value.trim();
                const descripcion = document.getElementById('descripcion').value.trim();
                const precio = document.getElementById('precio').value;

                // Validar campos
                if (!nombre) {
                    Swal.showValidationMessage('El nombre es obligatorio');
                    return false;
                }

                if (!precio || Number(precio) <= 0) {
                    Swal.showValidationMessage('Ingrese un precio mayor a cero');
                    return false;
                }

                return {
                    nombre,
                    descripcion,
                    precio: Number(precio)
                };

            }

        });

        // Si se confirmó el formulario
        if (resultado.isConfirmed) {

            await guardarProducto(
                resultado.value,
                esEdicion ? producto._id : null
            );

        }

    } catch (error) {

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.message
        });

    }

}

// Registrar o modificar producto
async function guardarProducto(producto, id = null) {

    try {
        const esEdicion = id !== null;
        const url = esEdicion ? `${API_URL}/productos/${id}` : `${API_URL}/productos`;
        const respuesta = await fetch(url, {

            method: esEdicion ? 'PUT' : 'POST',

            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },

            body: JSON.stringify(producto)

        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo guardar el producto');
        }

        await Swal.fire({
            icon: 'success',
            title: '¡Correcto!',
            text: esEdicion
                ? 'Producto modificado correctamente'
                : 'Producto registrado correctamente'
        });

        // Actualizar la tabla
        listarProductos();

    } catch (error) {

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.message
        });

    }

}

// Eliminar producto
async function eliminarProducto(id) {

    const resultado = await Swal.fire({

        title: '¿Eliminar producto?',

        text: 'Esta acción no se puede deshacer.',

        icon: 'warning',

        showCancelButton: true,

        confirmButtonColor: '#dc3545',

        confirmButtonText: 'Sí, eliminar',

        cancelButtonText: 'Cancelar'

    });

    if (!resultado.isConfirmed) {
        return;
    }

    try {

        const respuesta = await fetch(`${API_URL}/productos/${id}`, {

            method: 'DELETE',

            headers: {
                'Authorization': `Bearer ${token}`
            }

        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo eliminar el producto');
        }

        await Swal.fire({
            icon: 'success',
            title: 'Eliminado',
            text: 'El producto fue eliminado correctamente'
        });

        // Actualizar la tabla
        listarProductos();

    } catch (error) {

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.message
        });

    }

}

// Cerrar sesión
btnCerrarSesion.addEventListener('click', async () => {

    const resultado = await Swal.fire({
        title: '¿Cerrar sesión?',
        text: '¿Estás seguro de que deseas salir?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, salir',
        cancelButtonText: 'Cancelar'
    });

    if (resultado.isConfirmed) {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        window.location.href = '../LOGIN';
    }

});

// Botón para registrar un nuevo producto
btnNuevoProducto.addEventListener('click', () => {
    abrirModalProducto();
});

// Inicializar módulo
async function iniciar() {

    if (!token) {
        window.location.href = '../LOGIN';
        return;
    }

    // Mostrar nombre del usuario
    const usuario = JSON.parse(localStorage.getItem('usuario'));

    if (usuario) {
        nombreUsuario.textContent = `Bienvenido, ${usuario.nombre || usuario.email}`;
    }

    // Consultar productos
    await listarProductos();

}

iniciar();
