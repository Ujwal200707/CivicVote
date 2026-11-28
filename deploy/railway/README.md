# Deploy CivicVote on Railway

CivicVote runs as eight Railway services: the frontend, six Spring Boot
applications, and one MySQL service. The Dockerfiles in this folder expect each
GitHub-connected service to use the repository root as its build context.

## 1. Prepare the repository

Commit and push the changes you want deployed to the GitHub branch Railway will
use. Railway's GitHub builder cannot see uncommitted local changes.

Create a Railway project and add these services, using the exact names shown:

| Railway service | Build configuration |
| --- | --- |
| `mysql` | Add the Railway MySQL database |
| `eureka` | Dockerfile path `/deploy/railway/Dockerfile.backend`; `SERVICE_MODULE=eureka-server` |
| `api-gateway` | Same Dockerfile; `SERVICE_MODULE=api-gateway` |
| `auth-service` | Same Dockerfile; `SERVICE_MODULE=auth-service` |
| `election-service` | Same Dockerfile; `SERVICE_MODULE=election-service` |
| `voting-service` | Same Dockerfile; `SERVICE_MODULE=voting-service` |
| `result-service` | Same Dockerfile; `SERVICE_MODULE=result-service` |
| `frontend` | Dockerfile path `/deploy/railway/Dockerfile.frontend` |

For each application service, connect the same GitHub repository, leave its
root directory at the repository root, and set `RAILWAY_DOCKERFILE_PATH` to the
path in the table. The backend Dockerfile builds the selected Maven module from
the shared `backend/pom.xml`.

## 2. Initialize MySQL

Use the Railway MySQL service's `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, and
`MYSQLPASSWORD` values to connect with a MySQL client. Run
`database/01-auth-schema.sql` through `database/04-result-schema.sql` in order
to create the four application databases. Run `database/05-development-data.sql`
only if you want its sample records.

If you temporarily enable a public TCP proxy to import the SQL, disable it
afterward. Keep MySQL private for normal application traffic.

## 3. Set Railway variables

Use Railway's reference-variable syntax in each service's **Variables** tab.
Never commit secrets or paste them into source files.
Add the domain-based variables in step 4 after Railway has assigned both public
domains.

### Eureka

The Eureka server listens on port `8761` by default. Do not generate a public
domain for it.

### Each Eureka client

Set these on `api-gateway`, `auth-service`, `election-service`,
`voting-service`, and `result-service`:

```text
EUREKA_URL=http://${{eureka.RAILWAY_PRIVATE_DOMAIN}}:8761/eureka/
EUREKA_INSTANCE_HOSTNAME=${{RAILWAY_PRIVATE_DOMAIN}}
JWT_SECRET=<one newly generated, long random value shared by all five services>
```

The `api-gateway` also needs:

```text
GATEWAY_PORT=8080
```

### Database-backed services

Set these on `auth-service`, `election-service`, `voting-service`, and
`result-service`:

```text
DB_HOST=${{mysql.MYSQLHOST}}
DB_PORT=${{mysql.MYSQLPORT}}
DB_USERNAME=${{mysql.MYSQLUSER}}
DB_PASSWORD=${{mysql.MYSQLPASSWORD}}
```

Set `ADMIN_USERNAME` and a new strong `ADMIN_PASSWORD` on `auth-service`.
Set the same newly generated `INTERNAL_API_KEY` on `voting-service` and
`result-service`.

The frontend container listens on port `8080`. Generate public domains for
`api-gateway` and `frontend`, and set each domain's target port to `8080`.
Do not expose Eureka, the application services, or MySQL publicly.

## 4. Deploy and verify

Deploy MySQL and initialize its schemas first, then deploy Eureka, the four
database-backed services, the gateway, and finally the frontend. Generate
public domains for the gateway and frontend, then add these variables:

```text
# api-gateway
FRONTEND_ORIGIN=https://${{frontend.RAILWAY_PUBLIC_DOMAIN}}

# frontend
VITE_API_BASE_URL=https://${{api-gateway.RAILWAY_PUBLIC_DOMAIN}}/api
```

Redeploy the gateway and frontend so the CORS origin and built API URL use the
final domains.

Open the frontend's Railway domain and check the service logs if login or API
requests fail. The gateway must be able to reach Eureka, and Eureka must show
the five registered client applications. Keep production secrets in Railway
variables and enable database backups before using real voter data.

This project is an educational example, not a certified system for binding
public elections.
