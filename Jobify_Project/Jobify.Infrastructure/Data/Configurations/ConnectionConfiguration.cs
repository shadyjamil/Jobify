using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Jobify.Domain.Entities;

namespace Jobify.Infrastructure.Data.Configurations;

public class ConnectionConfiguration : IEntityTypeConfiguration<Connection>
{
    public void Configure(EntityTypeBuilder<Connection> builder)
    {
        builder.ToTable("Connections");

        builder.HasKey(c => c.Id);

        builder.Property(c => c.ConnectedToType)
            .IsRequired()
            .HasMaxLength(20);

        builder.HasOne(c => c.JobSeeker)
            .WithMany(js => js.Connections)
            .HasForeignKey(c => c.JobSeekerId);
    }
}