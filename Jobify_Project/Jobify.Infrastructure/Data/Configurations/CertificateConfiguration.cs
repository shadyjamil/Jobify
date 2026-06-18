using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Jobify.Domain.Entities;

namespace Jobify.Infrastructure.Data.Configurations;

public class CertificateConfiguration : IEntityTypeConfiguration<Certificate>
{
    public void Configure(EntityTypeBuilder<Certificate> builder)
    {
        builder.ToTable("Certificates");

        builder.HasKey(c => c.Id);

        builder.Property(c => c.Name)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(c => c.Issuer)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(c => c.CredentialUrl)
            .HasMaxLength(500);

        builder.HasOne(c => c.CV)
            .WithMany(cv => cv.Certificates)
            .HasForeignKey(c => c.CVId);
    }
}