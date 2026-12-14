import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strips any properties from the incoming request that aren't defined in your DTO
      forbidNonWhitelisted: true, // Throws an error if non-whitelisted properties are present
      transform: true, // Automatically transforms payloads to be objects typed according to their DTO classes
    }),
  );

  const port = process.env.PORT || 3000;
  const config = new DocumentBuilder()
    .setTitle("KCK API")
    .setDescription("API documentation for Kitchen Coordination Kitchen")
    .setVersion("1.0")
    .addTag("users", "User management endpoints")
    .addServer(`http://localhost:${port || 3000}`, "Development server")
    .build();
  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup("api", app, document);

  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}

bootstrap();
