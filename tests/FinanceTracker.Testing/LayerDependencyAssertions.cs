using System.Reflection;
using Xunit;

namespace FinanceTracker.Testing;

/// <summary>Comprobaciones de la dirección de dependencias entre las capas de Clean Architecture.</summary>
public static class LayerDependencyAssertions
{
    /// <summary>Verifica que las capas de un servicio no referencian capas prohibidas.</summary>
    public static void AssertServiceLayersRespectCleanArchitecture(string serviceName)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(serviceName);

        var domain = Assembly.Load($"{serviceName}.Domain");
        var application = Assembly.Load($"{serviceName}.Application");
        var infrastructure = Assembly.Load($"{serviceName}.Infrastructure");

        AssertDoesNotReference(
            domain,
            $"{serviceName}.Application",
            $"{serviceName}.Infrastructure",
            $"{serviceName}.Api");

        AssertDoesNotReference(application, $"{serviceName}.Infrastructure", $"{serviceName}.Api");

        AssertDoesNotReference(infrastructure, $"{serviceName}.Api");
    }

    private static void AssertDoesNotReference(Assembly assembly, params string[] forbiddenAssemblyNames)
    {
        var referencedNames = assembly.GetReferencedAssemblies()
            .Select(reference => reference.Name ?? string.Empty)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        foreach (var forbiddenName in forbiddenAssemblyNames)
        {
            Assert.False(
                referencedNames.Contains(forbiddenName),
                $"{assembly.GetName().Name} no debe referenciar {forbiddenName}.");
        }
    }
}
