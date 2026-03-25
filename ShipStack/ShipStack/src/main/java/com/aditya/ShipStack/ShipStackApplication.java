package com.aditya.ShipStack;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@EnableAsync
@SpringBootApplication
class ShipStackApplication {

	public static void main(String[] args) {
		SpringApplication.run(ShipStackApplication.class, args);
	}

}
