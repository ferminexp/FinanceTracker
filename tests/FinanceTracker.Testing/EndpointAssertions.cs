using System.Net;
using System.Text.Json;
using Xunit;

namespace FinanceTracker.Testing;

/// <summary>Comprobaciones reutilizables sobre el contrato HTTP común de los servicios.</summary>
public static class EndpointAssertions
{
    /// <summary>Comprueba que GET /health responde 200 con {"status":"Healthy"}.</summary>
    public static async Task AssertHealthyAsync(this HttpClient client)
    {
        ArgumentNullException.ThrowIfNull(client);

        using var response = await client.GetAsync("/health");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);

        var body = await response.Content.ReadAsStringAsync();
        using var document = JsonDocument.Parse(body);
        Assert.Equal(JsonValueKind.Object, document.RootElement.ValueKind);
        Assert.Equal("Healthy", document.RootElement.GetProperty("status").GetString());
    }

    /// <summary>Comprueba que el documento OpenAPI es accesible y contiene el endpoint de salud.</summary>
    public static async Task AssertOpenApiDocumentAsync(this HttpClient client)
    {
        ArgumentNullException.ThrowIfNull(client);

        using var response = await client.GetAsync("/openapi/v1.json");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);

        var body = await response.Content.ReadAsStringAsync();
        using var document = JsonDocument.Parse(body);
        Assert.Equal(JsonValueKind.Object, document.RootElement.ValueKind);

        Assert.True(document.RootElement.TryGetProperty("openapi", out var openApiVersion));
        Assert.Equal(JsonValueKind.String, openApiVersion.ValueKind);
        Assert.False(string.IsNullOrWhiteSpace(openApiVersion.GetString()));

        Assert.True(document.RootElement.TryGetProperty("paths", out var paths));
        Assert.Equal(JsonValueKind.Object, paths.ValueKind);
        Assert.True(paths.TryGetProperty("/health", out _));
    }

    /// <summary>Comprueba que la interfaz Scalar es accesible siguiendo redirecciones y devuelve HTML.</summary>
    public static async Task AssertScalarUiAsync(this HttpClient client)
    {
        ArgumentNullException.ThrowIfNull(client);

        using var response = await client.GetAsync("/scalar");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("text/html", response.Content.Headers.ContentType?.MediaType);
    }

    /// <summary>Comprueba que la ruta indicada no está expuesta (404).</summary>
    public static async Task AssertNotFoundAsync(this HttpClient client, string requestUri)
    {
        ArgumentNullException.ThrowIfNull(client);
        ArgumentException.ThrowIfNullOrWhiteSpace(requestUri);

        using var response = await client.GetAsync(requestUri);
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
