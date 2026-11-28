# CampusHub

Student management platform for administrators, lecturers and students.

## Tech stack
Java 25 · Spring Boot 4.2 (Web MVC, Data JPA, Security, Validation) · Flyway · MariaDB · Maven · HTML/CSS/JS frontend

## Repository layout
- `backend/` - Spring Boot REST API (`com.campushub`)
- `frontend/` - static web frontend
- `docs/` - architecture and database notes

## Local setup
1. Install JDK 25 and MariaDB.
2. Create the database and user (pick your own password):
   ```sql
   CREATE DATABASE campushub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'campushub'@'localhost' IDENTIFIED BY 'choose-a-password';
   GRANT ALL PRIVILEGES ON campushub.* TO 'campushub'@'localhost';
   ```
3. Export credentials (do **not** commit them):
   ```sh
   export DB_PASSWORD='choose-a-password'
   # optional: DB_URL, DB_USERNAME (defaults: jdbc:mariadb://localhost:3306/campushub, campushub)
   ```
4. Run the backend:
   ```sh
   cd backend
   ./mvnw spring-boot:run
   ```
   The API starts on http://localhost:8080.

## Workflow
`main` (releases) ← `develop` (integration) ← `feature/*` branches via reviewed pull requests.
Commit prefixes: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`.

## Contributors
- Awwal Braimah 
- David Adesokangit add README.md
git commit -m "docs: update README"
git push origin main

git checkout -b develop
git push -u origin develop
