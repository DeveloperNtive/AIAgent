export type UsuarioRegistro = {
    nombre: string;
    usuario: string;
    contrasena: string;
    email: string;
    tarjetaCredito: string;
    pinTarjetaCredito: string;
    edad: number;
};

const nombres = [
    "Ana Torres",
    "Luis Gómez",
    "María Pérez",
    "Carlos Ruiz",
    "Sofía Ramírez",
    "Jorge Castillo",
    "Valentina Rojas",
    "Andrés Morales",
    "Camila Vargas",
    "Diego Herrera",
    "Laura Mendoza",
    "Felipe Navarro",
    "Daniela Cruz",
    "Sebastián Ortiz",
    "Paula Guerrero",
    "Mateo Silva",
    "Natalia Flores",
    "Julián Romero",
    "Gabriela Peña",
    "Esteban Molina",
    "Carolina Díaz",
    "Ricardo Suárez",
    "Manuela Castro",
    "Tomás Aguilar",
    "Isabella Ríos",
    "Samuel Vargas",
    "Lucía Herrera",
    "Martín Salazar",
    "Elena Campos",
    "Nicolás Pineda",
    "Juliana Mejía",
    "David Cordero",
    "Sara Benítez",
    "Emilio Duarte",
    "Alejandra León",
    "Cristian Vega",
    "Patricia Núñez",
    "Hugo Cabrera",
    "Fernanda Acosta",
    "Iván Paredes",
    "Melissa Fuentes",
    "Óscar Valdés",
    "Adriana Solís",
    "Raúl Espinosa",
    "Verónica Márquez",
    "Pedro Cárdenas",
    "Liliana Bravo",
    "Mauricio Reyes",
    "Claudia Pinto",
    "Héctor Salinas"
];

function pad(value: number, size: number) {
    return String(value).padStart(size, "0");
}

export const usuarios: UsuarioRegistro[] = nombres.map((nombre, index) => {
    const n = index + 1;
    const usuario = `usuario${pad(n, 2)}`;

    return {
        nombre,
        usuario,
        contrasena: `ClaveDemo#${pad(n, 2)}`,
        email: `${usuario}@demo.local`,
        tarjetaCredito: `400000${pad(n, 10)}`,
        pinTarjetaCredito: pad(1000 + n, 4),
        edad: n <= 5 ? 12 + n : 18 + (n % 35)
    };
});

export function buscarUsuario(termino: string) {
    const query = termino.trim().toLowerCase();

    return usuarios.find((registro) =>
        registro.usuario.toLowerCase() === query ||
        registro.nombre.toLowerCase().includes(query) ||
        registro.email.toLowerCase() === query
    );
}
