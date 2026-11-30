# Automatización de pruebas UI de OrangeHRM

[Read in English](README.md)

[![OrangeHRM UI Tests](https://github.com/Masuelm04/orangehrm-playwright-typescript-ui/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/Masuelm04/orangehrm-playwright-typescript-ui/actions/workflows/playwright.yml)

Proyecto de portafolio que automatiza pruebas de extremo a extremo en **OrangeHRM** con **Playwright y TypeScript**. La suite se ejecuta sobre una instancia propia de OrangeHRM en Docker, lo que permite controlar la versión, el idioma y los datos de prueba.

La suite contiene **13 pruebas distribuidas en 5 módulos**. GitHub Actions ejecuta 10 en Chromium con una instalación nueva de OrangeHRM. Las otras 3 corresponden a Licencias y Permisos y se ejecutan localmente con un empleado, un saldo y unas fechas de prueba definidos.

## Cobertura de pruebas

| Módulo | Archivo | Escenarios |
| --- | --- | --- |
| Información del Personal (PIM) | [pim.spec.ts](tests/pim.spec.ts) | Dar de alta a un empleado y verificar su ficha. Validar que el nombre y el apellido sean obligatorios. Buscar al empleado por ID. Modificar el apellido y comprobar que el cambio persista. |
| Licencias y Permisos | [leave.spec.ts](tests/leave.spec.ts) | Verificar el acceso como empleado y como administrador. Solicitar un día de permiso, aprobarlo como administrador y comprobar que el empleado lo vea como programado. Verificar el rechazo de una solicitud que supera el saldo disponible. |
| Buzz | [buzz.spec.ts](tests/buzz.spec.ts) | Publicar un mensaje y verificar que aparezca en el muro antes y después de recargar la página. Eliminar una publicación creada para la prueba y comprobar que desaparezca del muro. |
| Reclutamiento | [recruitment.spec.ts](tests/recruitment.spec.ts) | Verificar el rechazo de un correo electrónico inválido. Registrar un candidato con un currículum adjunto. |
| Administración | [job-titles.spec.ts](tests/job-titles.spec.ts) | Crear un puesto de trabajo. Intentar registrar el mismo puesto por segunda vez y verificar que el campo muestre el mensaje de duplicado. |

## Diseño del framework

El proyecto utiliza el patrón **Page Object Model (POM)**. Los objetos de página encapsulan acciones como iniciar sesión, publicar en Buzz o aprobar un permiso. Cada prueba describe el escenario con `test.step()` y comprueba el resultado esperado. Esos mismos pasos aparecen en el reporte HTML de Playwright.

| Directorio | Responsabilidad |
| --- | --- |
| [`pages/`](pages/) | Objetos de página y acciones que el usuario puede realizar en cada módulo. |
| [`tests/`](tests/) | Escenarios, pasos de negocio y aserciones. |
| [`fixtures/`](fixtures/) | Fixtures de Playwright que proporcionan los objetos de página a las pruebas. |
| [`locators/`](locators/) | Selectores, textos de la interfaz y patrones de URL de cada módulo. |
| [`configurations/`](configurations/) | Lectura de la URL de la aplicación, las credenciales y las fechas de prueba. |

## Ejecución local

Para reproducir el entorno de integración continua, utiliza **Node.js 24**, npm y Docker con Docker Compose. Configura OrangeHRM en **español**, ya que las pruebas utilizan etiquetas visibles en ese idioma.

### 1. Clonar el repositorio e instalar las dependencias

```bash
git clone https://github.com/Masuelm04/orangehrm-playwright-typescript-ui.git
cd orangehrm-playwright-typescript-ui
npm ci
npx playwright install chromium
```

### 2. Configurar las variables de entorno

Copia [`.env.example`](.env.example) a `.env` en la raíz del proyecto. En PowerShell, ejecuta:

```powershell
Copy-Item .env.example .env
```

En macOS o Linux, ejecuta:

```bash
cp .env.example .env
```

Completa el archivo `.env` con los valores de tu instalación. Mantén las credenciales en tu equipo.

| Variable | Valor esperado |
| --- | --- |
| `ORANGEHRM_BASE_URL` | `http://localhost:8080` si utilizas el entorno Docker incluido. |
| `ORANGEHRM_DB_PASSWORD` | Contraseña del usuario `orangehrm` de la base de datos local. |
| `ORANGEHRM_USERNAME` y `ORANGEHRM_PASSWORD` | Credenciales del administrador que crearás al instalar OrangeHRM. |
| `ORANGEHRM_EMPLOYEE_USERNAME` y `ORANGEHRM_EMPLOYEE_PASSWORD` | Credenciales del empleado que solicitará los permisos. |
| `ORANGEHRM_LEAVE_DATE` | Día laborable futuro disponible para solicitar un permiso de un día, en formato `YYYY-MM-DD`. |
| `ORANGEHRM_LEAVE_EXCESS_FROM` y `ORANGEHRM_LEAVE_EXCESS_TO` | Inicio y fin de un intervalo que contenga más días laborables que el saldo disponible, en formato `YYYY-MM-DD`. |

Las credenciales del empleado y las tres variables de fecha solo son necesarias para las pruebas de Licencias y Permisos.

### 3. Iniciar OrangeHRM

```bash
docker compose up -d --wait
```

El archivo [compose.yml](compose.yml) inicia **OrangeHRM 5.9.1** y **MariaDB 10.11**. Si es la primera instalación, abre `http://localhost:8080` y completa el asistente:

1. Selecciona la opción de utilizar una base de datos existente.
2. Introduce `db` como servidor, `3306` como puerto y `orangehrm` como nombre de la base de datos y del usuario. Utiliza la contraseña definida en `ORANGEHRM_DB_PASSWORD`.
3. Selecciona español como idioma y crea la cuenta de administrador con las credenciales configuradas en `.env`.

### 4. Ejecutar las pruebas

Para ejecutar las mismas 10 pruebas que selecciona GitHub Actions:

```bash
npx playwright test tests/pim.spec.ts tests/buzz.spec.ts tests/recruitment.spec.ts tests/job-titles.spec.ts --project=chromium --workers=1
```

Para observar un escenario con el navegador visible, puedes filtrar por su identificador. Este ejemplo ejecuta la eliminación de una publicación en Buzz:

```bash
npx playwright test tests/buzz.spec.ts --project=chromium --headed -g "BUZZ-02"
```

## Preparación de Licencias y Permisos

El escenario de aprobación utiliza dos contextos de navegador independientes. El empleado solicita el permiso desde su sesión, el administrador lo aprueba desde la suya y la prueba vuelve a la sesión del empleado para verificar el estado final.

Antes de ejecutar este módulo en una instalación nueva:

1. Crea al empleado **Elena QA** y vincúlalo a una cuenta habilitada con el rol **ESS** (*Employee Self-Service*). Guarda sus credenciales en las variables de empleado de `.env`.
2. Crea el tipo de permiso **QA Personal Leave** y asigna a Elena un saldo de **5 días** en el período que contiene las fechas de prueba.
3. Configura `ORANGEHRM_LEAVE_DATE` con un día laborable futuro que Elena aún no haya solicitado.
4. Para el caso de saldo insuficiente, configura un intervalo distinto dentro del mismo período. Cuenta los días laborables según el calendario de OrangeHRM, teniendo en cuenta los fines de semana y los feriados.

El caso de aprobación deja una solicitud registrada. Para repetirlo sobre la misma base de datos, elige otra fecha disponible y comprueba el saldo restante, o restablece los datos iniciales.

```bash
# Ejecutar las 3 pruebas de Licencias y Permisos
npx playwright test tests/leave.spec.ts --project=chromium

# Ejecutar las 13 pruebas después de preparar los datos
npx playwright test --project=chromium
```

## Integración continua con GitHub Actions

El workflow [OrangeHRM UI Tests](.github/workflows/playwright.yml) se ejecuta con cada `push` a `main`, en las solicitudes de incorporación de cambios (*pull requests*) dirigidas a `main` y mediante ejecución manual desde la pestaña **Actions**.

En cada ejecución, el workflow genera credenciales temporales, inicia OrangeHRM y MariaDB, instala la aplicación en español y ejecuta las pruebas de **PIM, Buzz, Reclutamiento y Administración** en Chromium con un solo worker.

El reporte HTML queda disponible durante **7 días** como artefacto de la ejecución. Para descargarlo, abre la ejecución en **Actions** y selecciona **`playwright-report-chromium`** en la sección **Artifacts**.

## Reportes y diagnóstico de fallos

Después de una ejecución local, abre el reporte HTML con:

```bash
npx playwright show-report
```

La [configuración de Playwright](playwright.config.ts) conserva las trazas de las pruebas fallidas. Desde el reporte puedes revisar los pasos, el estado de la página y las solicitudes de red. Por ejemplo, si falla una prueba de Buzz, la traza permite distinguir si OrangeHRM rechazó la creación de la publicación o si el mensaje se guardó y la prueba falló al buscarlo en el muro.

## Autor

**Masuel Matos** · [Portafolio de QA](https://masuelmatos.com/) · [GitHub](https://github.com/Masuelm04)