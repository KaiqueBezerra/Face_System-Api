import { fastifyCors } from "@fastify/cors";
import { fastify } from "fastify";
import {
    jsonSchemaTransform,
    serializerCompiler,
    validatorCompiler,
    type ZodTypeProvider,
} from "fastify-type-provider-zod";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import fastifyRateLimit from "@fastify/rate-limit";
import z from "zod";
import { env } from "./env.ts";

const app = fastify().withTypeProvider<ZodTypeProvider>();

// Swagger (OpenAPI)
app.register(fastifySwagger, {
    openapi: {
        info: {
            title: "Face System API",
            description: "API for face system",
            version: "1.0.0",
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    transform: jsonSchemaTransform,
});

app.register(fastifySwaggerUi, {
    routePrefix: "/docs", // acess docs at http://localhost:3333/docs
});

app.register(fastifyCors, {
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
});

app.register(fastifyRateLimit, {
    global: false, // don't apply these settings to all the routes of the context
    max: 3000, // default global max rate limit
});

app.setSerializerCompiler(serializerCompiler);
app.setValidatorCompiler(validatorCompiler);

app.get(
    "/api/health",
    {
        config: {
            rateLimit: {
                max: 10,
                timeWindow: "1 minute",
            },
        },
        schema: {
            tags: ["Health"],
            summary: "Health check",
            description: "Check if the API is running.",
            response: {
                200: z.object({
                    status: z.string().default("OK"),
                    message: z.string().default("Face System API is running."),
                }),
            },
        },
    },
    () => {
        return {
            status: "OK",
            message: "Face System API is running.",
        };
    }
);

// app.register(appRoutes);

app.listen({ port: env.PORT });