/*
 * Archivo Java del backend.
 * Esta clase arranca Spring Boot y sirve como punto de entrada del servidor.
 * No contiene reglas del restaurante: su responsabilidad es encender la aplicacion,
 * activar el escaneo de componentes y habilitar capacidades globales como tareas
 * programadas y ejecucion asincrona.
 *
 * Desde aqui se ponen en marcha controladores, servicios, repositorios y
 * configuraciones que luego consumira el frontend React.
 */
package com.franchesco.reservados;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
// Permite ejecutar tareas programadas, por ejemplo revisiones automaticas de reservas.
@EnableScheduling
// Permite ejecutar procesos en segundo plano, como emails, sin bloquear la respuesta HTTP.
@EnableAsync
public class ReservadosApplication {

	public static void main(String[] args) {
		// Spring levanta el contenedor, registra beans y arranca el servidor web embebido.
		SpringApplication.run(ReservadosApplication.class, args);
	}

}
