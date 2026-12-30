using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace FinanceTracker.Testing;

/// <summary>Extensiones comunes para configurar WebApplicationFactory en las pruebas de integración.</summary>
public static class WebApplicationFactoryExtensions
{
    /// <summary>Crea una fábrica que arranca la aplicación en el entorno indicado.</summary>
    public static WebApplicationFactory<TEntryPoint> WithEnvironment<TEntryPoint>(
        this WebApplicationFactory<TEntryPoint> factory,
        string environment)
        where TEntryPoint : class
    {
        ArgumentNullException.ThrowIfNull(factory);

        return factory.WithWebHostBuilder(builder => builder.UseEnvironment(environment));
    }
}
