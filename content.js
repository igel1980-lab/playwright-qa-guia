/* Contenido de la guía. Bloques de día: 'texto' | {h} | {code} | {note}. En los textos, `código` y **negrita**. */
window.CONTENT = {
  days: [
    {
      id: 'd1', title: 'Qué es Playwright y en qué se diferencia de Selenium', goal: 'Saber explicarlo en 2 minutos',
      topics: [
        'Playwright es una librería de Microsoft para automatizar navegadores (Chromium, Firefox y WebKit) con **una sola API**. Tiene versiones para TypeScript/JavaScript, **Java**, Python y .NET.',
        { h: 'Las piezas (de fuera hacia dentro)' },
        '`Playwright` → arranca el motor. `Browser` → un navegador lanzado (caro de crear: uno por clase o por suite). `BrowserContext` → una “sesión de incógnito” aislada: cookies, localStorage y caché propios (barato: **uno por test**). `Page` → una pestaña dentro del contexto.',
        { code: `import com.microsoft.playwright.*;

public class PrimerTest {
  public static void main(String[] args) {
    try (Playwright playwright = Playwright.create()) {
      Browser browser = playwright.chromium().launch(
          new BrowserType.LaunchOptions().setHeadless(false).setSlowMo(200));
      BrowserContext context = browser.newContext();
      Page page = context.newPage();
      page.navigate("https://playwright.dev");
      System.out.println(page.title());
    } // try-with-resources cierra todo
  }
}` },
        { h: 'Diferencias con Selenium que te van a preguntar' },
        '**Esperas automáticas:** antes de cada acción Playwright comprueba que el elemento sea visible, estable, que reciba eventos y esté habilitado. Adiós a `Thread.sleep` y a la mayoría de `WebDriverWait`.',
        '**Comunicación:** Selenium habla WebDriver (HTTP, un comando por petición, con un driver por navegador). Playwright Java arranca un **driver Node.js incluido**, y este controla los navegadores por una conexión persistente (pipe, o WebSocket en remoto): CDP en Chromium y versiones parcheadas de Firefox y WebKit que Playwright descarga. Es más rápido, recibe eventos en tiempo real y no hay que gestionar chromedriver.',
        '**Aislamiento barato:** un `BrowserContext` nuevo por test tarda milisegundos; en Selenium sueles abrir un navegador nuevo o limpiar cookies a mano.',
        '**Todo incluido:** interceptar red, mocks, test de API, trazas, vídeo, capturas, emulación móvil, codegen. En Selenium muchas de estas cosas requieren herramientas extra.',
        '**Dónde Selenium sigue ganando:** más navegadores reales (incluido Safari real y navegadores antiguos), Grid y proveedores en la nube muy maduros, ecosistema y comunidad más grandes.',
        { h: 'Montar el proyecto (Maven)' },
        { code: `<!-- XML: pom.xml -->
<dependency>
  <groupId>com.microsoft.playwright</groupId>
  <artifactId>playwright</artifactId>
  <version>1.49.0</version>
</dependency>
<dependency>
  <groupId>org.junit.jupiter</groupId>
  <artifactId>junit-jupiter</artifactId>
  <version>5.11.3</version>
  <scope>test</scope>
</dependency>` },
        { note: 'La primera ejecución descarga los navegadores automáticamente. En CI se instalan con: `mvn exec:java -e -D exec.mainClass=com.microsoft.playwright.CLI -D exec.args="install --with-deps"`' }
      ],
      tasks: [
        'Leer el día y explicar en voz alta Playwright → Browser → BrowserContext → Page',
        'Preparar tu respuesta de 1 minuto: “¿Por qué Playwright y no Selenium?”',
        'Crear un proyecto Maven y ejecutar el `PrimerTest` (opcional si no tienes portátil a mano)',
        'Repasar las tarjetas del tema “Fundamentos”'
      ]
    },
    {
      id: 'd2', title: 'Localizadores y esperas automáticas', goal: 'El tema estrella de las entrevistas',
      topics: [
        'Un `Locator` es una **receta para encontrar** el elemento, no el elemento en sí. Se resuelve cada vez que lo usas, por eso no existe el “StaleElementReferenceException” de Selenium.',
        { h: 'Orden de preferencia recomendado' },
        'La documentación de Playwright pide priorizar los localizadores orientados al usuario, con `getByRole` primero, y dejar el test id para cuando no hay otra opción. Un orden práctico: 1) `getByRole` (como lo ve un usuario o un lector de pantalla) · 2) `getByLabel` · 3) `getByPlaceholder` · 4) `getByText` · 5) `getByAltText` / `getByTitle` · 6) `getByTestId` · 7) CSS/XPath con `locator()` solo como último recurso.',
        { code: `import com.microsoft.playwright.options.AriaRole;

page.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName("Iniciar sesión")).click();
page.getByLabel("Email").fill("raquel@test.com");
page.getByPlaceholder("Buscar").fill("playwright");
page.getByText("Bienvenida", new Page.GetByTextOptions().setExact(true));
page.getByTestId("submit-btn");            // atributo data-testid por defecto
page.locator(".card").getByText("Precio"); // CSS: último recurso
page.locator("//table//tr[2]");             // XPath, mejor evitarlo` },
        { h: 'Filtrar y encadenar' },
        { code: `Locator fila = page.getByRole(AriaRole.ROW)
    .filter(new Locator.FilterOptions().setHasText("Raquel"));
fila.getByRole(AriaRole.BUTTON, new Locator.GetByRoleOptions().setName("Editar")).click();

page.getByRole(AriaRole.LISTITEM)
    .filter(new Locator.FilterOptions().setHas(page.getByText("Agotado")))
    .count();

page.getByRole(AriaRole.LISTITEM).first();
page.getByRole(AriaRole.LISTITEM).nth(2);   // empieza en 0
for (Locator item : page.getByRole(AriaRole.LISTITEM).all()) {
  System.out.println(item.textContent());
}` },
        { h: 'Modo estricto' },
        'Si un locator encuentra **varios** elementos y haces una acción (`click`, `fill`…), Playwright lanza un error en lugar de pulsar el primero. Te obliga a ser preciso. Si de verdad quieres uno, usa `first()`, `nth()` o filtra.',
        { h: 'Auto-waiting: qué comprueba antes de actuar' },
        'Antes de un `click()`: que el elemento esté **adjunto** al DOM, **visible**, **estable** (sin animación), que **reciba eventos** (nada encima tapándolo) y que esté **habilitado**. Cada acción tiene su lista: `fill()`, por ejemplo, comprueba que sea **visible**, **habilitado** y **editable**. Si no lo consigue en el timeout (30 s por defecto), falla con un mensaje claro.',
        { code: `page.setDefaultTimeout(10_000);              // acciones
page.setDefaultNavigationTimeout(20_000);    // navegación
page.getByText("Cargando").waitFor(
    new Locator.WaitForOptions().setState(WaitForSelectorState.HIDDEN));
page.waitForURL("**/dashboard");` },
        { note: 'Frase para la entrevista: “En Playwright casi nunca escribo esperas explícitas; me apoyo en el auto-waiting de las acciones y en las aserciones web-first, que reintentan hasta cumplirse”.' }
      ],
      tasks: [
        'Memorizar el orden de prioridad de localizadores y saber justificarlo (accesibilidad + robustez)',
        'Explicar qué es el modo estricto y cómo resolverlo',
        'Recitar las 5 comprobaciones del auto-waiting',
        'Hacer el ejercicio del día 2',
        'Repasar tarjetas “Localizadores” y “Esperas”'
      ]
    },
    {
      id: 'd3', title: 'Acciones y aserciones', goal: 'Interactuar y verificar como un pro',
      topics: [
        { h: 'Acciones habituales' },
        { code: `Locator campo = page.getByLabel("Nombre");
campo.fill("Raquel");                 // borra y escribe
campo.clear();
campo.pressSequentially("Raquel",     // tecla a tecla (autocompletados)
    new Locator.PressSequentiallyOptions().setDelay(50));
campo.press("Enter");
page.getByLabel("Acepto").check();
page.getByLabel("País").selectOption("ES");
page.getByText("Menú").hover();
page.getByText("Archivo").dblclick();
page.getByLabel("CV").setInputFiles(Paths.get("cv.pdf"));
page.locator("#origen").dragTo(page.locator("#destino"));
page.keyboard().press("Control+A");` },
        { h: 'Aserciones web-first' },
        'Se importan de `PlaywrightAssertions`. **Reintentan** hasta que se cumplen o vence el timeout (5 s por defecto). Por eso son mejores que leer un valor y comparar con `assertEquals`, que comprueba una sola vez y provoca tests inestables.',
        { code: `import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

assertThat(page).hasTitle("Mi tienda");
assertThat(page).hasURL(Pattern.compile(".*/carrito"));
Locator aviso = page.getByRole(AriaRole.ALERT);
assertThat(aviso).isVisible();
assertThat(aviso).hasText("Guardado correctamente");
assertThat(aviso).containsText("Guardado");
assertThat(page.getByRole(AriaRole.LISTITEM)).hasCount(3);
assertThat(page.getByLabel("Acepto")).isChecked();
assertThat(page.getByRole(AriaRole.BUTTON,
    new Page.GetByRoleOptions().setName("Guardar"))).isEnabled();
assertThat(page.getByLabel("Email")).hasValue("raquel@test.com");
assertThat(aviso).not().isVisible();` },
        { code: `// MAL: comprueba una sola vez → flaky
assertEquals("3", page.locator(".contador").textContent());

// BIEN: reintenta hasta que el texto sea "3"
assertThat(page.locator(".contador")).hasText("3");

// Cambiar el timeout de todas las aserciones
PlaywrightAssertions.setDefaultAssertionTimeout(10_000);` },
        { h: 'Situaciones especiales' },
        { code: `// Diálogos (alert/confirm): registrar ANTES de provocarlo
page.onDialog(dialog -> dialog.accept());

// Nueva pestaña / popup
Page popup = page.waitForPopup(() ->
    page.getByText("Abrir ayuda").click());
assertThat(popup).hasTitle("Ayuda");

// Descargas
Download descarga = page.waitForDownload(() ->
    page.getByText("Exportar CSV").click());
descarga.saveAs(Paths.get("target/export.csv"));

// iframes
page.frameLocator("#pago").getByLabel("Número de tarjeta").fill("4242...");` }
      ],
      tasks: [
        'Saber explicar por qué `assertThat(...).hasText()` es mejor que `assertEquals(textContent())`',
        'Repasar cómo manejar diálogos, popups, descargas e iframes',
        'Hacer el ejercicio del día 3',
        'Repasar tarjetas “Aserciones”'
      ]
    },
    {
      id: 'd4', title: 'Page Object Model con JUnit 5', goal: 'Diseñar un framework mantenible',
      topics: [
        'En Java Playwright **no trae runner propio**: se integra con JUnit 5 (o TestNG). Hay dos formas de montarlo.',
        { h: 'Opción A: ciclo de vida clásico' },
        { code: `class BaseTest {
  static Playwright playwright;
  static Browser browser;
  BrowserContext context;
  Page page;

  @BeforeAll
  static void lanzarNavegador() {
    playwright = Playwright.create();
    browser = playwright.chromium().launch();
  }

  @AfterAll
  static void cerrarNavegador() { playwright.close(); }

  @BeforeEach
  void nuevoContexto() {
    context = browser.newContext();   // aislamiento por test
    page = context.newPage();
  }

  @AfterEach
  void cerrarContexto() { context.close(); }
}` },
        { h: 'Opción B: anotación @UsePlaywright (versiones recientes)' },
        'Playwright for Java incluye una extensión de JUnit que crea y cierra los objetos por ti y te los **inyecta** como parámetros del test. Es lo más parecido a los fixtures de TypeScript.',
        { code: `import com.microsoft.playwright.junit.UsePlaywright;
import com.microsoft.playwright.junit.Options;
import com.microsoft.playwright.junit.OptionsFactory;

@UsePlaywright(LoginTest.MisOpciones.class)
class LoginTest {

  public static class MisOpciones implements OptionsFactory {
    @Override
    public Options getOptions() {
      return new Options()
          .setHeadless(true)
          .setTestIdAttribute("data-test")   // SauceDemo usa data-test
          .setContextOptions(new Browser.NewContextOptions()
              .setBaseURL("https://www.saucedemo.com"));
    }
  }

  @Test
  void loginCorrecto(Page page) {
    page.navigate("/");
    // ...
  }
}` },
        { h: 'Page Object' },
        'Cada página (o componente) es una clase con sus **locators** y sus **acciones de negocio**. El test solo cuenta la historia. Las aserciones, preferiblemente en el test (o en métodos `verificar…` claros).',
        { code: `public class LoginPage {
  private final Page page;
  private final Locator usuario;
  private final Locator password;
  private final Locator entrar;
  private final Locator error;

  public LoginPage(Page page) {
    this.page = page;
    this.usuario = page.getByPlaceholder("Username");
    this.password = page.getByPlaceholder("Password");
    this.entrar = page.getByRole(AriaRole.BUTTON,
        new Page.GetByRoleOptions().setName("Login"));
    this.error = page.getByTestId("error");
  }

  public LoginPage abrir() { page.navigate("/"); return this; }

  public InventarioPage loginComo(String user, String pass) {
    usuario.fill(user);
    password.fill(pass);
    entrar.click();
    return new InventarioPage(page);
  }

  public Locator error() { return error; }
}` },
        { code: `@Test
void usuarioBloqueadoVeError(Page page) {
  LoginPage login = new LoginPage(page).abrir();
  login.loginComo("locked_out_user", "secret_sauce");
  assertThat(login.error()).containsText("locked out");
}` },
        { note: 'Buenas prácticas que puedes mencionar: tests independientes (sin orden), datos de prueba propios por test, nada de `sleep`, locators de usuario, un concepto por test, nombres que describan el comportamiento.' }
      ],
      tasks: [
        'Saber explicar las dos formas de integrar Playwright con JUnit 5',
        'Escribir de memoria un Page Object de login',
        'Hacer el ejercicio del día 4',
        'Repasar tarjetas “Framework y POM”'
      ]
    },
    {
      id: 'd5', title: 'Contextos, login, API y red', goal: 'Lo que distingue a un perfil senior',
      topics: [
        { h: 'Reutilizar el login (storage state)' },
        'Loguearse por la interfaz en cada test es lento. Te logueas **una vez**, guardas cookies y localStorage en un fichero y lo cargas en cada contexto nuevo.',
        { code: `// Una vez (p. ej. en @BeforeAll)
BrowserContext ctx = browser.newContext();
Page p = ctx.newPage();
p.navigate("https://app.test/login");
p.getByLabel("Email").fill("qa@test.com");
p.getByLabel("Contraseña").fill(System.getenv("QA_PASS"));
p.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName("Entrar")).click();
p.waitForURL("**/dashboard");
ctx.storageState(new BrowserContext.StorageStateOptions()
    .setPath(Paths.get("target/auth.json")));
ctx.close();

// En cada test
BrowserContext context = browser.newContext(new Browser.NewContextOptions()
    .setStorageStatePath(Paths.get("target/auth.json")));` },
        { h: 'Varios usuarios en un mismo test' },
        'Dos `BrowserContext` = dos usuarios independientes en el mismo navegador (p. ej. un chat entre admin y cliente).',
        { h: 'Test de API' },
        { code: `APIRequestContext api = playwright.request().newContext(
    new APIRequest.NewContextOptions()
        .setBaseURL("https://jsonplaceholder.typicode.com")
        .setExtraHTTPHeaders(Map.of("Accept", "application/json")));

APIResponse resp = api.post("/posts", RequestOptions.create()
    .setData(Map.of("title", "Hola", "userId", 1)));
assertThat(resp).isOK();                 // 2xx
assertEquals(201, resp.status());
assertTrue(resp.text().contains("Hola"));
api.dispose();` },
        'Uso típico: **preparar datos por API** (crear usuario, pedido…) y verificar solo la parte visual por la interfaz. Tests más rápidos y estables.',
        { h: 'Interceptar y simular la red' },
        { code: `// Devolver una respuesta falsa
page.route("**/api/productos", route -> route.fulfill(
    new Route.FulfillOptions()
        .setStatus(200)
        .setContentType("application/json")
        .setBody("[]")));
page.navigate("/tienda");
assertThat(page.getByText("No hay productos")).isVisible();

// Simular un error 500
page.route("**/api/pagos", route ->
    route.fulfill(new Route.FulfillOptions().setStatus(500)));

// Bloquear imágenes para ir más rápido
page.route("**/*.{png,jpg,jpeg}", route -> route.abort());

// Esperar una respuesta concreta
Response r = page.waitForResponse("**/api/login", () ->
    page.getByRole(AriaRole.BUTTON,
        new Page.GetByRoleOptions().setName("Entrar")).click());
assertEquals(200, r.status());` },
        { h: 'Emulación' },
        { code: `BrowserContext movil = browser.newContext(new Browser.NewContextOptions()
    .setViewportSize(390, 844)
    .setDeviceScaleFactor(3)
    .setIsMobile(true)
    .setHasTouch(true)
    .setLocale("es-ES")
    .setTimezoneId("Europe/Madrid")
    .setGeolocation(40.4168, -3.7038)
    .setPermissions(List.of("geolocation")));` },
        { note: 'En Java no existe el catálogo de dispositivos (`devices["iPhone 13"]`) de TypeScript: se configuran a mano viewport, escala, móvil, táctil y user agent.' }
      ],
      tasks: [
        'Saber explicar storage state y por qué acelera la suite',
        'Escribir un test de API con `APIRequestContext`',
        'Saber mockear una respuesta con `page.route` y simular un error 500',
        'Hacer el ejercicio del día 5',
        'Repasar tarjetas “Red y API” y “Contextos”'
      ]
    },
    {
      id: 'd6', title: 'Paralelismo, depuración, CI e informes', goal: 'Ejecutar a escala y diagnosticar fallos',
      topics: [
        { h: 'Paralelismo con JUnit 5' },
        { code: `# properties: src/test/resources/junit-platform.properties
junit.jupiter.execution.parallel.enabled = true
junit.jupiter.execution.parallel.mode.default = concurrent
junit.jupiter.execution.parallel.config.strategy = fixed
junit.jupiter.execution.parallel.config.fixed.parallelism = 4` },
        { note: 'Clave: los objetos de Playwright **no son thread-safe**. Cada hilo necesita su propio `Playwright` (y su `Browser`). `@UsePlaywright` ya lo gestiona por hilo; en el modelo clásico se usa un `ThreadLocal` o instancias por clase.' },
        { h: 'Depurar' },
        { code: `# bash: grabar interacciones y generar código Java
mvn exec:java -e -D exec.mainClass=com.microsoft.playwright.CLI \\
  -D exec.args="codegen --target java demo.playwright.dev/todomvc"

# Ejecutar con el inspector (pausa paso a paso)
PWDEBUG=1 mvn test

# Abrir una traza
mvn exec:java -e -D exec.mainClass=com.microsoft.playwright.CLI \\
  -D exec.args="show-trace target/trace.zip"` },
        { h: 'Trace Viewer: la herramienta que más impresiona' },
        'Graba cada acción con capturas del DOM antes y después, red, consola y código fuente. Se abre en local o en trace.playwright.dev. Ideal para entender fallos que solo pasan en CI.',
        { code: `context.tracing().start(new Tracing.StartOptions()
    .setScreenshots(true).setSnapshots(true).setSources(true));
// ... test ...
context.tracing().stop(new Tracing.StopOptions()
    .setPath(Paths.get("target/traces/" + nombreTest + ".zip")));` },
        { code: `// Capturas y vídeo
page.screenshot(new Page.ScreenshotOptions()
    .setPath(Paths.get("target/fallo.png")).setFullPage(true));
BrowserContext ctx = browser.newContext(new Browser.NewContextOptions()
    .setRecordVideoDir(Paths.get("target/videos")));` },
        { h: 'CI (GitHub Actions)' },
        { code: `# YAML: .github/workflows/e2e.yml
name: e2e
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: '21' }
      - run: mvn -B install -D skipTests --no-transfer-progress
      - run: mvn exec:java -e -D exec.mainClass=com.microsoft.playwright.CLI -D exec.args="install --with-deps"
      - run: mvn test
      - uses: actions/upload-artifact@v4
        if: failure()
        with: { name: trazas, path: target/traces }` },
        'Alternativa: usar la imagen Docker oficial `mcr.microsoft.com/playwright/java`, que trae navegadores y dependencias.',
        'Informes en Java: los XML de **Surefire** (los entiende cualquier CI) y, para algo visual, **Allure**. Reintentos: Surefire con `-Dsurefire.rerunFailingTestsCount=2` (útil, pero un test que necesita reintentos es un test a arreglar).',
        { h: 'Por si te preguntan por el runner de TypeScript' },
        'Muchas empresas usan Playwright con TypeScript. No necesitas escribirlo, pero sí reconocer: `playwright.config.ts` (proyectos por navegador, `workers`, `retries`, `reporter: html`, `use: { trace: "on-first-retry" }`), **fixtures** (`{ page }` inyectado en cada test), **UI mode** (`npx playwright test --ui`) y **comparación visual** con `toHaveScreenshot()` (no existe en Java).',
        { code: `// TypeScript: solo para reconocerlo
import { test, expect } from '@playwright/test';

test('login correcto', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await expect(page).toHaveURL(/inventory/);
});` }
      ],
      tasks: [
        'Explicar por qué los objetos de Playwright no se comparten entre hilos',
        'Saber contar cómo depurarías un test que solo falla en CI (trazas, vídeo, capturas)',
        'Repasar el pipeline de CI y la nota sobre el runner de TypeScript',
        'Hacer el ejercicio del día 6',
        'Repasar tarjetas “Ejecución y CI” y “Depuración”'
      ]
    },
    {
      id: 'd7', title: 'Simulacro de entrevista', goal: 'Ensayar en voz alta',
      topics: [
        'Hoy no hay teoría nueva. Practica **en voz alta**, mejor grabándote con el móvil. Las respuestas cortas y con un ejemplo real ganan siempre.',
        { h: 'Preséntate (60–90 s)' },
        'Estructura: quién eres → experiencia en QA (manual + automatización) → stack (Java, JUnit, Playwright) → un logro concreto con impacto (p. ej. “reduje la regresión manual de X días a Y horas”) → por qué este puesto.',
        { h: 'Preguntas de comportamiento (método STAR)' },
        '**S**ituación, **T**area, **A**cción, **R**esultado. Prepara 3 historias: un bug importante que encontraste, un conflicto con desarrollo sobre si algo era bug, y una mejora de proceso que propusiste.',
        { h: 'Preguntas para hacerles tú' },
        '¿Qué proporción de tests es E2E frente a API y unitarios? · ¿Quién escribe los tests automatizados, QA o desarrollo? · ¿Cómo gestionáis los tests inestables? · ¿Los tests bloquean el merge en CI? · ¿Cuál sería mi primer reto en los primeros 3 meses?',
        { h: 'Live coding: cómo afrontarlo' },
        'Piensa en voz alta. Empieza por el escenario (pasos + resultado esperado), elige locators de usuario, usa aserciones web-first y, si te sobra tiempo, extrae un Page Object. Si no recuerdas una firma exacta, dilo y sigue: valoran el razonamiento.',
        { note: 'Truco: abre la pestaña Preguntas, activa “Solo para repasar” y haz una ronda rápida antes de la entrevista.' }
      ],
      tasks: [
        'Grabar tu presentación de 90 segundos',
        'Preparar 3 historias STAR',
        'Hacer una ronda completa de tarjetas en voz alta',
        'Hacer el ejercicio final (live coding de 20 minutos)',
        'Preparar 3 preguntas para el entrevistador'
      ]
    }
  ],

  cheats: [
    { title: 'Arranque y estructura', items: [
      { label: 'Jerarquía', text: '`Playwright` → `Browser` (caro) → `BrowserContext` (barato, uno por test) → `Page`.' },
      { label: 'Lanzar navegador', code: `Playwright pw = Playwright.create();
Browser browser = pw.chromium().launch(            // firefox(), webkit()
    new BrowserType.LaunchOptions().setHeadless(false).setSlowMo(100));
Browser chrome = pw.chromium().launch(
    new BrowserType.LaunchOptions().setChannel("chrome")); // Chrome instalado` },
      { label: 'Contexto con opciones', code: `BrowserContext ctx = browser.newContext(new Browser.NewContextOptions()
    .setBaseURL("https://app.test")
    .setViewportSize(1280, 720)
    .setLocale("es-ES"));
Page page = ctx.newPage();
page.navigate("/login");` }
    ]},
    { title: 'Localizadores', items: [
      { label: 'Por rol', code: `page.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName("Guardar"));
page.getByRole(AriaRole.LINK, new Page.GetByRoleOptions().setName("Inicio"));
page.getByRole(AriaRole.HEADING, new Page.GetByRoleOptions().setLevel(1));
page.getByRole(AriaRole.CHECKBOX, new Page.GetByRoleOptions().setChecked(true));` },
      { label: 'Otros getBy…', code: `page.getByLabel("Email");
page.getByPlaceholder("Buscar…");
page.getByText("Hola");                      // contiene, sin distinguir mayúsculas
page.getByText(Pattern.compile("^Total: \\\\d+"));
page.getByAltText("logo");
page.getByTitle("Cerrar");
page.getByTestId("checkout");` },
      { label: 'Cambiar el atributo de test id', code: `pw.selectors().setTestIdAttribute("data-qa");` },
      { label: 'Filtrar, encadenar y elegir', code: `page.getByRole(AriaRole.ROW).filter(new Locator.FilterOptions().setHasText("Ana"));
page.getByRole(AriaRole.ROW).filter(new Locator.FilterOptions().setHasNotText("Baja"));
page.locator(".card").filter(new Locator.FilterOptions().setHas(page.getByText("Oferta")));
lista.first(); lista.last(); lista.nth(1); lista.count(); lista.all();
botonA.or(botonB);   // uno u otro
page.getByRole(AriaRole.BUTTON).and(page.getByTitle("Enviar"));` }
    ]},
    { title: 'Acciones', items: [
      { label: 'Formularios', code: `loc.fill("texto");   loc.clear();   loc.press("Tab");
loc.pressSequentially("abc");
loc.check();  loc.uncheck();  loc.setChecked(true);
loc.selectOption("valor");
loc.selectOption(new SelectOption().setLabel("España"));
loc.setInputFiles(Paths.get("archivo.pdf"));` },
      { label: 'Ratón y teclado', code: `loc.click();  loc.dblclick();  loc.hover();
loc.click(new Locator.ClickOptions().setButton(MouseButton.RIGHT));
loc.click(new Locator.ClickOptions().setModifiers(List.of(KeyboardModifier.SHIFT)));
loc.dragTo(destino);
page.keyboard().press("Control+S");
loc.scrollIntoViewIfNeeded();` },
      { label: 'Leer valores (sin aserción)', code: `String t = loc.textContent();
String v = loc.inputValue();
String href = loc.getAttribute("href");
boolean visible = loc.isVisible();   // instantáneo, no espera
List<String> textos = page.getByRole(AriaRole.LISTITEM).allTextContents();` }
    ]},
    { title: 'Aserciones', items: [
      { label: 'Import', code: `import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;` },
      { label: 'Página', code: `assertThat(page).hasTitle("Inicio");
assertThat(page).hasURL("https://app.test/home");
assertThat(page).hasURL(Pattern.compile(".*/home"));` },
      { label: 'Locator', code: `assertThat(loc).isVisible();      assertThat(loc).isHidden();
assertThat(loc).isEnabled();      assertThat(loc).isDisabled();
assertThat(loc).isChecked();      assertThat(loc).isEditable();
assertThat(loc).isFocused();      assertThat(loc).isAttached();
assertThat(loc).hasText("Exacto");
assertThat(loc).containsText("parte");
assertThat(loc).hasValue("abc");
assertThat(loc).hasAttribute("aria-expanded", "true");
assertThat(loc).hasClass(Pattern.compile("activo"));
assertThat(loc).hasCount(5);
assertThat(loc).not().isVisible();` },
      { label: 'API y timeouts', code: `assertThat(apiResponse).isOK();
assertThat(loc).isVisible(new LocatorAssertions.IsVisibleOptions().setTimeout(10_000));
PlaywrightAssertions.setDefaultAssertionTimeout(10_000);` }
    ]},
    { title: 'Esperas', items: [
      { label: 'Regla de oro', text: 'Acciones y `assertThat` ya esperan. Nunca `Thread.sleep`. Evita `page.waitForTimeout()` salvo para depurar.' },
      { label: 'Esperas explícitas legítimas', code: `page.waitForURL("**/pedido/**");
page.waitForLoadState(LoadState.NETWORKIDLE); // desaconsejado: mejor un elemento o waitForResponse
loc.waitFor(new Locator.WaitForOptions().setState(WaitForSelectorState.VISIBLE));
Response r = page.waitForResponse("**/api/items", () -> boton.click());
Page popup = page.waitForPopup(() -> enlace.click());
Download d = page.waitForDownload(() -> exportar.click());` },
      { label: 'Timeouts globales', code: `page.setDefaultTimeout(15_000);            // acciones (30 s por defecto)
page.setDefaultNavigationTimeout(30_000);
context.setDefaultTimeout(15_000);` }
    ]},
    { title: 'Red y API', items: [
      { label: 'Mock de respuesta', code: `page.route("**/api/user", route -> route.fulfill(new Route.FulfillOptions()
    .setStatus(200).setContentType("application/json")
    .setBody("{\\"name\\":\\"Raquel\\"}")));` },
      { label: 'Modificar una respuesta real', code: `page.route("**/api/items", route -> {
  APIResponse real = route.fetch();
  String body = real.text().replace("\\"stock\\":5", "\\"stock\\":0");
  route.fulfill(new Route.FulfillOptions().setResponse(real).setBody(body));
});` },
      { label: 'Abortar y escuchar', code: `page.route("**/analytics/**", Route::abort);
page.onRequest(req -> System.out.println(req.method() + " " + req.url()));
page.onResponse(res -> { if (res.status() >= 400) System.out.println(res.url()); });` },
      { label: 'Cliente de API', code: `APIRequestContext api = pw.request().newContext(new APIRequest.NewContextOptions()
    .setBaseURL("https://api.test")
    .setExtraHTTPHeaders(Map.of("Authorization", "Bearer " + token)));
APIResponse r = api.get("/users/1");
api.post("/users", RequestOptions.create().setData(Map.of("name", "Ana")));
api.put("/users/1", RequestOptions.create().setData(datos));
api.delete("/users/1");
r.status(); r.ok(); r.text(); r.headers();` },
      { label: 'Compartir sesión UI ↔ API', code: `APIResponse r = page.request().get("/api/perfil");  // usa las cookies del contexto
context.request().post("/api/carrito", RequestOptions.create().setData(item));` }
    ]},
    { title: 'Login y contextos', items: [
      { label: 'Guardar y reutilizar sesión', code: `ctx.storageState(new BrowserContext.StorageStateOptions().setPath(Paths.get("auth.json")));
browser.newContext(new Browser.NewContextOptions().setStorageStatePath(Paths.get("auth.json")));` },
      { label: 'Cookies y permisos', code: `ctx.addCookies(List.of(new Cookie("token", "abc").setUrl("https://app.test")));
ctx.clearCookies();
ctx.grantPermissions(List.of("clipboard-read"));` },
      { label: 'HTTP basic auth', code: `browser.newContext(new Browser.NewContextOptions()
    .setHttpCredentials("usuario", "clave"));` }
    ]},
    { title: 'JUnit 5 y ejecución', items: [
      { label: '@UsePlaywright', code: `@UsePlaywright
class BusquedaTest {
  @Test
  void busca(Page page) {
    page.navigate("https://playwright.dev");
    assertThat(page).hasTitle(Pattern.compile("Playwright"));
  }
}` },
      { label: 'Parametrizar datos', code: `@ParameterizedTest
@CsvSource({"standard_user,true", "locked_out_user,false"})
void login(String usuario, boolean ok, Page page) { /* ... */ }` },
      { label: 'Comandos Maven', code: `# bash
mvn test
mvn test -Dtest=LoginTest
mvn test -Dtest=LoginTest#usuarioBloqueadoVeError
mvn test -Dgroups=smoke          # con @Tag("smoke")
HEADLESS=false mvn test          # si lo lees en tus opciones` }
    ]},
    { title: 'Depuración', items: [
      { label: 'Herramientas', text: '**Codegen** (graba y genera código) · **Inspector** con `PWDEBUG=1` · `page.pause()` · **Trace Viewer** · capturas y vídeo · `headless=false` + `slowMo`.' },
      { label: 'Pausar en un punto', code: `page.pause();   // abre el inspector (con headless=false)` },
      { label: 'Trazas', code: `context.tracing().start(new Tracing.StartOptions()
    .setScreenshots(true).setSnapshots(true).setSources(true));
context.tracing().stop(new Tracing.StopOptions().setPath(Paths.get("trace.zip")));` }
    ]}
  ],

  cards: [
    { id: 'f1', topic: 'Fundamentos', q: '¿Qué es Playwright y qué navegadores soporta?', a: 'Una librería open source de Microsoft para automatizar navegadores con una única API. Soporta Chromium (Chrome, Edge), Firefox y WebKit (el motor de Safari), en Windows, Linux y macOS, con bindings para TypeScript/JS, Java, Python y .NET.' },
    { id: 'f2', topic: 'Fundamentos', q: 'Explica Browser, BrowserContext y Page.', a: '`Browser` es la instancia del navegador (costosa de crear). `BrowserContext` es una sesión aislada, como una ventana de incógnito, con sus propias cookies y almacenamiento; se crea en milisegundos, así que lo normal es uno por test. `Page` es una pestaña dentro de un contexto.' },
    { id: 'f3', topic: 'Fundamentos', q: '¿Por qué elegirías Playwright en lugar de Selenium?', a: 'Auto-waiting y aserciones que reintentan (menos tests flaky), aislamiento barato con contextos, red y API integradas (mocks, interceptación), herramientas de depuración muy potentes (trace viewer, codegen) y gestión de navegadores incluida. Selenium sigue siendo mejor si necesitas navegadores reales muy variados o ya tienes una infraestructura de Grid.' },
    { id: 'f4', topic: 'Fundamentos', q: '¿Cómo se comunica Playwright con el navegador?', a: 'La librería Java arranca un driver Node.js incluido, que controla los navegadores por una conexión persistente (pipe, o WebSocket en remoto): CDP en Chromium y versiones parcheadas de Firefox y WebKit. Selenium usa el protocolo WebDriver por HTTP con un driver por navegador. Por eso Playwright puede escuchar eventos (red, consola, diálogos) en tiempo real.' },
    { id: 'f5', topic: 'Fundamentos', q: '¿Qué significa headless y cuándo lo usas?', a: 'Ejecutar el navegador sin interfaz gráfica. Es el modo por defecto y el que se usa en CI, porque es más rápido y no necesita pantalla. En local se desactiva (`setHeadless(false)`, a veces con `setSlowMo`) para ver lo que pasa al depurar.' },
    { id: 'f6', topic: 'Fundamentos', q: '¿Playwright sirve solo para tests E2E?', a: 'No. También para tests de API (`APIRequestContext`), tests de componentes (en JS), scraping, generar PDFs y capturas, y monitorización sintética. En Java se usa sobre todo para E2E y API.' },

    { id: 'l1', topic: 'Localizadores', q: '¿Qué localizadores priorizas y por qué?', a: 'Los orientados al usuario: `getByRole` primero, luego `getByLabel`, `getByPlaceholder`, `getByText`, y `getByTestId` cuando no hay nada semántico. Reflejan cómo usa la página una persona (y un lector de pantalla), así que resisten cambios de CSS o de estructura. CSS/XPath, solo como último recurso.' },
    { id: 'l2', topic: 'Localizadores', q: '¿Qué es un Locator y en qué se diferencia de un WebElement de Selenium?', a: 'Un Locator es una descripción de cómo encontrar el elemento, que se resuelve justo cuando actúas. Por eso no hay elementos “stale”: si el DOM se re-renderiza, el locator vuelve a buscarlo. Un WebElement es una referencia a un nodo concreto que puede quedar obsoleta.' },
    { id: 'l3', topic: 'Localizadores', q: '¿Qué es el modo estricto?', a: 'Si un locator coincide con varios elementos y ejecutas una acción, Playwright lanza un error en vez de elegir uno al azar. Te obliga a escribir locators precisos. Se resuelve afinando el locator (filtrando por texto, por un elemento hijo o encadenando) o, si es intencionado, con `first()`, `last()` o `nth()`.' },
    { id: 'l4', topic: 'Localizadores', q: 'En una tabla, ¿cómo pulsas “Editar” en la fila de un usuario concreto?', a: 'Filtro la fila y busco dentro: `page.getByRole(AriaRole.ROW).filter(new Locator.FilterOptions().setHasText("Raquel")).getByRole(AriaRole.BUTTON, new Locator.GetByRoleOptions().setName("Editar")).click();`' },
    { id: 'l5', topic: 'Localizadores', q: '¿Cuándo usarías data-testid?', a: 'Cuando el elemento no tiene un rol, texto o etiqueta estables (por ejemplo, iconos sin texto o textos que cambian con el idioma). Es un contrato explícito entre desarrollo y QA. Se puede cambiar el atributo con `playwright.selectors().setTestIdAttribute("data-qa")`.' },
    { id: 'l6', topic: 'Localizadores', q: '¿Cómo interactúas con un elemento dentro de un iframe?', a: 'Con `page.frameLocator("#id-del-iframe")` y, a partir de ahí, los mismos `getBy…`. Por ejemplo: `page.frameLocator("#pago").getByLabel("Tarjeta").fill("4242…")`. No hay que “cambiar de frame” como en Selenium.' },

    { id: 'e1', topic: 'Esperas', q: '¿Qué es el auto-waiting?', a: 'Antes de cada acción, Playwright espera automáticamente a que el elemento esté adjunto al DOM, visible, estable (sin animaciones), que reciba eventos (nada encima) y habilitado. Cada acción tiene su lista: `fill`, por ejemplo, comprueba visible, habilitado y editable. Si no ocurre antes del timeout (30 s por defecto), falla con un mensaje que explica qué condición no se cumplió.' },
    { id: 'e2', topic: 'Esperas', q: '¿Por qué no usar Thread.sleep?', a: 'Porque o esperas de más (tests lentos) o de menos (tests flaky). Lo correcto es esperar a una condición: las acciones y `assertThat` ya lo hacen, y para casos concretos existen `waitForURL`, `waitForResponse` o `locator.waitFor`.' },
    { id: 'e3', topic: 'Esperas', q: '¿Cuándo necesitas una espera explícita en Playwright?', a: 'Cuando lo que esperas no es una acción sobre un elemento: una navegación (`waitForURL`), una respuesta de red (`waitForResponse`), un popup o una descarga (`waitForPopup`, `waitForDownload`), o que algo desaparezca (`waitFor` con estado HIDDEN, aunque a menudo basta con `assertThat(loc).isHidden()`).' },
    { id: 'e4', topic: 'Esperas', q: '¿Qué timeouts hay y cómo se cambian?', a: 'Acciones: 30 s por defecto (`page.setDefaultTimeout`). Navegación: `page.setDefaultNavigationTimeout`. Aserciones: 5 s por defecto (`PlaywrightAssertions.setDefaultAssertionTimeout` o `setTimeout` en cada aserción). También se puede pasar un timeout a cada acción con sus opciones.' },

    { id: 'a1', topic: 'Aserciones', q: '¿Qué son las aserciones web-first?', a: 'Las de `PlaywrightAssertions.assertThat` sobre `Page` o `Locator`. Reintentan hasta que la condición se cumple o vence el timeout. Así la espera y la comprobación van en una sola línea y el test no depende de la velocidad de la aplicación.' },
    { id: 'a2', topic: 'Aserciones', q: 'Diferencia entre assertThat(loc).hasText("3") y assertEquals("3", loc.textContent()).', a: '`hasText` reintenta hasta que el texto sea “3”. `textContent()` lee el valor una sola vez y `assertEquals` compara al instante: si la app tarda unos milisegundos en actualizarse, el test falla de forma intermitente.' },
    { id: 'a3', topic: 'Aserciones', q: 'hasText frente a containsText.', a: '`hasText` exige que el texto completo coincida (sin contar los espacios de los extremos; acepta también una expresión regular). `containsText` solo comprueba que lo contiene. Con listas se puede pasar un array de textos esperados en orden.' },
    { id: 'a4', topic: 'Aserciones', q: '¿Cómo compruebas que algo NO está visible?', a: '`assertThat(loc).not().isVisible()` o `assertThat(loc).isHidden()`. Ambas también reintentan: esperan a que el elemento desaparezca.' },
    { id: 'a5', topic: 'Aserciones', q: '¿Tiene Playwright Java comparación visual de capturas?', a: 'No de forma nativa: `toHaveScreenshot()` es del runner de TypeScript. En Java se hacen capturas con `page.screenshot()` / `locator.screenshot()` y se comparan con una librería externa o con un servicio como Applitools o Percy.' },

    { id: 'p1', topic: 'Framework y POM', q: '¿Cómo se integra Playwright Java con un runner de tests?', a: 'Playwright Java es solo la librería, sin runner. Se usa con JUnit 5 o TestNG. Con JUnit 5 hay dos opciones: ciclo de vida manual (`@BeforeAll` lanza el navegador, `@BeforeEach` crea un contexto nuevo, `@AfterEach` lo cierra) o la extensión `@UsePlaywright`, que inyecta `Page`, `BrowserContext`, etc. como parámetros.' },
    { id: 'p2', topic: 'Framework y POM', q: '¿Qué es el Page Object Model y qué ventajas tiene?', a: 'Un patrón en el que cada página o componente es una clase que encapsula sus locators y sus acciones de negocio (p. ej. `loginComo(user, pass)`). Si cambia la interfaz, se arregla en un solo sitio; los tests se leen como escenarios y se reutiliza el código.' },
    { id: 'p3', topic: 'Framework y POM', q: '¿Pones las aserciones dentro del Page Object?', a: 'En general no: el Page Object modela la página y el test decide qué verificar. Como mucho expongo locators (`login.error()`) o métodos claramente nombrados como verificaciones. Así el Page Object sirve para escenarios positivos y negativos.' },
    { id: 'p4', topic: 'Framework y POM', q: '¿Cómo organizarías un framework de Playwright en Java desde cero?', a: 'Proyecto Maven con `pages/` (Page Objects y componentes), `tests/` por funcionalidad, una clase base o `@UsePlaywright` con opciones (base URL, headless desde variables de entorno), `utils/` para datos de prueba y clientes de API, configuración por entorno, trazas o vídeo en los fallos, ejecución en paralelo, tags (`smoke`, `regression`) y pipeline de CI con informes.' },
    { id: 'p5', topic: 'Framework y POM', q: '¿Cómo haces tests guiados por datos?', a: 'Con `@ParameterizedTest` de JUnit 5 y fuentes como `@CsvSource`, `@CsvFileSource` o `@MethodSource`. Cada combinación aparece como un caso independiente en el informe.' },
    { id: 'p6', topic: 'Framework y POM', q: '¿Cómo gestionas la configuración por entorno (dev, staging…)?', a: 'Con variables de entorno o propiedades del sistema (`-Denv=staging`) que eligen un fichero de configuración, del que se leen base URL y credenciales. Los secretos nunca van en el repositorio: se guardan en el gestor de secretos del CI.' },

    { id: 'r1', topic: 'Red y API', q: '¿Cómo mockeas una respuesta del backend?', a: 'Con `page.route("**/api/productos", route -> route.fulfill(new Route.FulfillOptions().setStatus(200).setContentType("application/json").setBody("[]")))`. Sirve para probar estados difíciles de reproducir: listas vacías, errores 500, tiempos de espera o datos límite.' },
    { id: 'r2', topic: 'Red y API', q: '¿Cómo haces tests de API con Playwright?', a: 'Con `APIRequestContext` (`playwright.request().newContext(...)` con base URL y cabeceras): `get`, `post`, `put`, `delete`, y se valida con `assertThat(response).isOK()`, `status()` y `text()`. Es útil por sí mismo y para preparar datos antes de un test de interfaz.' },
    { id: 'r3', topic: 'Red y API', q: '¿Por qué combinar API y UI en un mismo test?', a: 'Para no pasar por la interfaz en lo que no se está probando: creo el usuario o el pedido por API (rápido y estable) y compruebo por interfaz solo el comportamiento que me interesa. Los tests son más rápidos, más fiables y fallan por lo que deben.' },
    { id: 'r4', topic: 'Red y API', q: '¿Cómo esperas a que termine una petición concreta?', a: '`Response r = page.waitForResponse("**/api/login", () -> boton.click());` registra la espera y ejecuta la acción que provoca la petición. Después puedo comprobar `r.status()` o el cuerpo de la respuesta.' },
    { id: 'r5', topic: 'Red y API', q: '¿Cómo modificarías una respuesta real en lugar de inventarla?', a: 'Dentro de `route` llamo a `route.fetch()` para obtener la respuesta real, cambio lo que necesito del cuerpo y hago `route.fulfill` con `setResponse(real)` y el cuerpo modificado. Así mantengo datos realistas y fuerzo solo el caso límite.' },

    { id: 'c1', topic: 'Contextos', q: '¿Cómo evitas loguearte por la interfaz en cada test?', a: 'Me logueo una vez, guardo el estado con `context.storageState(...setPath("auth.json"))` y creo cada contexto con `setStorageStatePath("auth.json")`. Así los tests empiezan ya autenticados. El login lo cubre un test propio.' },
    { id: 'c2', topic: 'Contextos', q: '¿Cómo pruebas una interacción entre dos usuarios?', a: 'Con dos `BrowserContext` del mismo navegador, cada uno con su sesión (por ejemplo, admin y cliente), y una `Page` en cada uno. Están totalmente aislados entre sí.' },
    { id: 'c3', topic: 'Contextos', q: '¿Cómo emulas un móvil en Java?', a: 'Configurando el contexto: `setViewportSize`, `setDeviceScaleFactor`, `setIsMobile(true)`, `setHasTouch(true)` y `setUserAgent`. En Java no existe el catálogo de dispositivos de TypeScript. También se puede emular idioma, zona horaria, geolocalización y permisos.' },

    { id: 'x1', topic: 'Ejecución y CI', q: '¿Cómo ejecutas tests en paralelo con JUnit 5?', a: 'Activándolo en `junit-platform.properties` (`junit.jupiter.execution.parallel.enabled=true` y modo `concurrent`). Importante: los objetos de Playwright no son thread-safe, así que cada hilo necesita su propio `Playwright` y `Browser`. `@UsePlaywright` ya lo gestiona.' },
    { id: 'x2', topic: 'Ejecución y CI', q: '¿Cómo montarías Playwright en un pipeline de CI?', a: 'Checkout, configurar Java, instalar dependencias de Maven, instalar navegadores con `CLI install --with-deps` (o usar la imagen Docker oficial `mcr.microsoft.com/playwright/java`), `mvn test` en headless y, si falla, subir como artefactos las trazas, capturas, vídeos e informes de Surefire o Allure.' },
    { id: 'x3', topic: 'Ejecución y CI', q: '¿Cómo ejecutarías solo los tests de smoke?', a: 'Etiquetándolos con `@Tag("smoke")` y lanzando `mvn test -Dgroups=smoke`. Lo típico es smoke en cada pull request y la regresión completa por la noche o antes de una release.' },
    { id: 'x4', topic: 'Ejecución y CI', q: '¿Qué informes usarías?', a: 'Los XML de Surefire, que cualquier CI sabe mostrar, y Allure para un informe visual con pasos, capturas y adjuntos. Además, adjuntaría las trazas de Playwright de los tests fallidos.' },

    { id: 'd1q', topic: 'Depuración', q: 'Un test solo falla en CI. ¿Qué haces?', a: 'Reviso la traza del fallo en el Trace Viewer (acciones, DOM antes y después, red, consola), además de la captura y el vídeo. Busco diferencias de entorno: tamaño de ventana, velocidad, datos, zona horaria, headless. Lo reproduzco en local con esas mismas condiciones y arreglo la causa (locator o espera mal planteados, dependencia entre tests), no el síntoma.' },
    { id: 'd2q', topic: 'Depuración', q: '¿Qué es el Trace Viewer?', a: 'Una herramienta que abre un `.zip` grabado con `context.tracing()` y muestra paso a paso cada acción con instantáneas del DOM, peticiones de red, consola y código. Se abre con el CLI (`show-trace`) o en trace.playwright.dev.' },
    { id: 'd3q', topic: 'Depuración', q: '¿Qué es codegen y lo usarías para escribir los tests?', a: 'Graba tus interacciones en el navegador y genera el código (también en Java) con locators recomendados. Es muy útil para descubrir locators o arrancar rápido, pero el código generado hay que refactorizarlo a Page Objects y añadirle aserciones con sentido.' },
    { id: 'd4q', topic: 'Depuración', q: '¿Cómo depuras paso a paso?', a: 'Con `PWDEBUG=1`, que abre el Playwright Inspector y pausa en cada acción, o con `page.pause()` en un punto concreto (con headless desactivado). También ayudan `slowMo` y el depurador del IDE.' },

    { id: 's1', topic: 'Estrategia QA', q: '¿Qué es un test flaky y cómo lo atacas?', a: 'Un test que unas veces pasa y otras falla sin cambios en el código. Causas típicas: esperas fijas, locators frágiles, dependencias entre tests, datos compartidos, animaciones o el propio entorno. Lo ataco con aserciones web-first, locators de usuario, aislamiento por contexto y datos propios por test, y mocks de lo externo. Los reintentos solo dan visibilidad, no son la solución.' },
    { id: 's2', topic: 'Estrategia QA', q: '¿Qué automatizarías primero?', a: 'Los flujos críticos de negocio con más uso o más riesgo (login, compra, pago), la regresión repetitiva y los smoke tests de cada despliegue. No automatizaría lo que cambia mucho, lo que se ejecuta una sola vez ni lo que requiere juicio humano (usabilidad, exploratorio).' },
    { id: 's3', topic: 'Estrategia QA', q: 'Explica la pirámide de testing.', a: 'Muchos tests unitarios (rápidos y baratos), menos de integración o API y pocos E2E (lentos y más frágiles) que cubran los flujos críticos. Playwright encaja en E2E y API. Una suite con todo en E2E acaba siendo lenta e inestable.' },
    { id: 's4', topic: 'Estrategia QA', q: '¿Cómo aporta tu experiencia en QA manual a la automatización?', a: 'Sé diseñar casos (particiones, valores límite, caminos negativos), priorizar por riesgo y pensar como un usuario: eso decide qué automatizar y qué verificar. La automatización libera tiempo para el exploratorio, donde el criterio manual aporta más.' },
    { id: 's5', topic: 'Estrategia QA', q: '¿Cómo gestionas los datos de prueba?', a: 'Cada test crea los datos que necesita (mejor por API) con valores únicos (timestamp o UUID) y, si procede, los limpia al terminar. Así los tests se pueden ejecutar en paralelo y en cualquier orden. No dependo de datos fijos compartidos en el entorno.' },

    { id: 't1', topic: 'Runner TypeScript', q: 'Si el equipo usa Playwright con TypeScript, ¿qué tiene que no tenga Java?', a: 'Un runner propio (`@playwright/test`) con `playwright.config.ts`: proyectos por navegador o dispositivo, `workers`, `retries`, reportero HTML, trazas configurables (`on-first-retry`), fixtures, UI mode, comparación visual con `toHaveScreenshot()` y catálogo de dispositivos. Los conceptos (locators, auto-waiting, contextos, route) son idénticos, así que el cambio es sobre todo de sintaxis.' },
    { id: 't2', topic: 'Runner TypeScript', q: '¿Qué son los fixtures en Playwright Test?', a: 'Objetos que el runner prepara y entrega a cada test, como `{ page }`, con su preparación y limpieza automáticas. Puedes crear los tuyos (por ejemplo, una página ya logueada o un Page Object). En Java, lo más parecido es `@UsePlaywright` con la inyección de parámetros de JUnit, o `@BeforeEach`.' }
  ],

  exercises: [
    { day: 'd1', title: 'Tu primer script', prompt: 'Abre https://playwright.dev en Chromium visible, imprime el título de la página y haz clic en “Get started”. Comprueba que la URL contiene “intro”.', solution: `try (Playwright pw = Playwright.create()) {
  Browser browser = pw.chromium().launch(
      new BrowserType.LaunchOptions().setHeadless(false));
  Page page = browser.newContext().newPage();
  page.navigate("https://playwright.dev");
  System.out.println(page.title());
  page.getByRole(AriaRole.LINK,
      new Page.GetByRoleOptions().setName("Get started")).click();
  assertThat(page).hasURL(Pattern.compile(".*intro"));
}` },
    { day: 'd2', title: 'Localizadores en TodoMVC', prompt: 'En https://demo.playwright.dev/todomvc añade las tareas “Comprar pan” y “Estudiar Playwright”. Marca como completada solo “Comprar pan” usando un locator que filtre por texto.', solution: `page.navigate("https://demo.playwright.dev/todomvc");
Locator nueva = page.getByPlaceholder("What needs to be done?");
nueva.fill("Comprar pan");
nueva.press("Enter");
nueva.fill("Estudiar Playwright");
nueva.press("Enter");

page.getByTestId("todo-item")
    .filter(new Locator.FilterOptions().setHasText("Comprar pan"))
    .getByRole(AriaRole.CHECKBOX)
    .check();` },
    { day: 'd3', title: 'Aserciones en TodoMVC', prompt: 'Siguiendo el ejercicio anterior: comprueba que hay 2 tareas, que el contador muestra “1 item left” y que, al filtrar por “Completed”, solo se ve “Comprar pan”.', solution: `assertThat(page.getByTestId("todo-item")).hasCount(2);
assertThat(page.getByTestId("todo-count")).hasText("1 item left");

page.getByRole(AriaRole.LINK,
    new Page.GetByRoleOptions().setName("Completed")).click();
assertThat(page.getByTestId("todo-item")).hasCount(1);
assertThat(page.getByTestId("todo-item")).hasText("Comprar pan");` },
    { day: 'd4', title: 'Page Object de SauceDemo', prompt: 'Crea `LoginPage` e `InventarioPage` para https://www.saucedemo.com. Escribe un test que haga login con standard_user / secret_sauce y verifique que se ve el título “Products”, y otro que compruebe el error de locked_out_user.', solution: `public class InventarioPage {
  private final Page page;
  public InventarioPage(Page page) { this.page = page; }
  public Locator titulo() { return page.getByTestId("title"); }
}

@UsePlaywright(Opciones.class)   // baseURL = https://www.saucedemo.com
class LoginTest {
  @Test
  void loginCorrecto(Page page) {
    InventarioPage inv = new LoginPage(page).abrir()
        .loginComo("standard_user", "secret_sauce");
    assertThat(inv.titulo()).hasText("Products");
  }

  @Test
  void usuarioBloqueado(Page page) {
    LoginPage login = new LoginPage(page).abrir();
    login.loginComo("locked_out_user", "secret_sauce");
    assertThat(login.error()).containsText("locked out");
  }
}
// Nota: SauceDemo usa data-test en vez de data-testid, por eso
// Opciones incluye .setTestIdAttribute("data-test") (ver día 4).` },
    { day: 'd5', title: 'API + mock', prompt: '1) Con `APIRequestContext` crea un post en https://jsonplaceholder.typicode.com/posts y comprueba que devuelve 201. 2) En TodoMVC, bloquea todas las peticiones a imágenes y verifica que la página sigue funcionando.', solution: `APIRequestContext api = pw.request().newContext(
    new APIRequest.NewContextOptions()
        .setBaseURL("https://jsonplaceholder.typicode.com"));
APIResponse r = api.post("/posts", RequestOptions.create()
    .setData(Map.of("title", "Entrevista", "body", "Playwright", "userId", 1)));
assertEquals(201, r.status());
assertTrue(r.text().contains("Entrevista"));
api.dispose();

page.route("**/*.{png,jpg,jpeg,svg}", Route::abort);
page.navigate("https://demo.playwright.dev/todomvc");
assertThat(page.getByPlaceholder("What needs to be done?")).isVisible();` },
    { day: 'd6', title: 'Traza solo cuando falla', prompt: 'En una clase base con JUnit 5, inicia la grabación de la traza en cada test y guárdala solo si el test ha fallado. Pista: una extensión de JUnit o `TestWatcher`; si no, guarda siempre y explica cómo lo mejorarías.', solution: `@BeforeEach
void iniciar(TestInfo info) {
  context = browser.newContext();
  context.tracing().start(new Tracing.StartOptions()
      .setScreenshots(true).setSnapshots(true).setSources(true));
  page = context.newPage();
  nombre = info.getDisplayName().replaceAll("\\\\W+", "_");
}

@AfterEach
void terminar() {
  // Versión simple: guardar siempre
  context.tracing().stop(new Tracing.StopOptions()
      .setPath(Paths.get("target/traces/" + nombre + ".zip")));
  context.close();
}
// Mejora: una extensión que implemente AfterTestExecutionCallback
// (se ejecuta ANTES de @AfterEach) y mire
// context.getExecutionException().isPresent(): si el test falló,
// stop() con setPath; si pasó, stop() sin ruta y no se guarda nada.
// (Un TestWatcher no sirve: se llama después de @AfterEach,
// cuando la traza ya está parada y el contexto cerrado).` },
    { day: 'd7', title: 'Live coding (20 min)', prompt: 'En SauceDemo: haz login, añade al carrito “Sauce Labs Backpack”, comprueba que el icono del carrito muestra 1, ve al carrito y verifica que el producto aparece. Hazlo pensando en voz alta y con al menos un Page Object.', solution: `@Test
void anadirMochilaAlCarrito(Page page) {
  new LoginPage(page).abrir().loginComo("standard_user", "secret_sauce");

  page.getByTestId("inventory-item")
      .filter(new Locator.FilterOptions().setHasText("Sauce Labs Backpack"))
      .getByRole(AriaRole.BUTTON,
          new Locator.GetByRoleOptions().setName("Add to cart"))
      .click();

  assertThat(page.getByTestId("shopping-cart-badge")).hasText("1");

  page.getByTestId("shopping-cart-link").click();
  assertThat(page).hasURL(Pattern.compile(".*cart"));
  assertThat(page.getByTestId("inventory-item-name"))
      .hasText("Sauce Labs Backpack");
}
// Con setTestIdAttribute("data-test"). Qué contar mientras lo haces:
// locators de usuario, aserciones que esperan, un test independiente.` }
  ]
};
