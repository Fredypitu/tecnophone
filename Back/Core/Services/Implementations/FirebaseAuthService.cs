using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Text.Json;
using System.Text.RegularExpressions;
using Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;
using Microsoft.IdentityModel.Tokens;

public class FirebaseAuthService : IFirebaseAuthService
{

    public async Task<ClaimsPrincipal> ValidateTokenAsync(string token)
    {
        //token = token.Trim().Replace("\n", "").Replace("\r", "");
        
        var handler = new JwtSecurityTokenHandler();
        // Obtén las claves públicas de Firebase de manera asíncrona
        var publicKeys = await GetFirebasePublicKeys();

        var validationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = "https://securetoken.google.com/tecnophone-d871f",
            ValidateAudience = true,
            ValidAudience = "tecnophone-d871f",
            ValidateLifetime = true,
            IssuerSigningKeyResolver = (token, securityToken, kid, parameters) =>
            {
                // Devuelve las claves públicas ya obtenidas
                return publicKeys;
            }
        };

        try
        {
            return await Task.Run(() => handler.ValidateToken(token, validationParameters, out _));
        }
        catch (Exception ex)
        {
            throw new SecurityTokenException("Invalid token", ex);
        }
    }

     private async Task<IEnumerable<SecurityKey>> GetFirebasePublicKeys()
    {
        using var httpClient = new HttpClient();
        var response = await httpClient.GetStringAsync("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com");

        // Deserializa el JSON que contiene los certificados
        var certificates = JsonSerializer.Deserialize<Dictionary<string, string>>(response);

        if (certificates == null)
        {
            throw new InvalidOperationException("No se pudieron obtener los certificados de Firebase.");
        }

        var securityKeys = new List<SecurityKey>();

        foreach (var cert in certificates)
        {
            // Extrae la clave pública del certificado
            var rsa = ExtractPublicKeyFromCertificate(cert.Value);
            securityKeys.Add(new RsaSecurityKey(rsa));
        }

        return securityKeys;
    }

    private static RSA ExtractPublicKeyFromCertificate(string pem)
    {
        // Cargar el certificado PEM
        var cert = X509Certificate2.CreateFromPem(pem);

        // Extraer la clave pública RSA del certificado
        return cert.GetRSAPublicKey();
    }
}



