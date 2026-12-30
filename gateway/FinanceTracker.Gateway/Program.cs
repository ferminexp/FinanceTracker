using Serilog;

var builder = WebApplication.CreateBuilder(args);

// Logging estructurado con Serilog: el sink de consola se configura en código y los niveles en la sección "Serilog" de appsettings.
builder.Host.UseSerilog((context, services, configuration) => configuration
    .ReadFrom.Configuration(context.Configuration)
    .ReadFrom.Services(services)
    .Enrich.FromLogContext()
    .WriteTo.Console());

// Errores en formato ProblemDetails (RFC 7807).
builder.Services.AddProblemDetails();

// YARP carga las rutas y los clústeres desde la sección "ReverseProxy" de la configuración.
builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

var app = builder.Build();

app.UseExceptionHandler();
app.UseSerilogRequestLogging();

// Endpoint de salud simple y sin autenticación. Las rutas de negocio se añadirán en fases posteriores.
app.MapGet("/health", () => Results.Ok(new { status = "Healthy" }))
    .WithName("Health")
    .WithTags("Health")
    .Produces(StatusCodes.Status200OK);

app.MapReverseProxy();

app.Run();

// Necesario para que las pruebas de integración puedan usar WebApplicationFactory<Program>.
public partial class Program { }
