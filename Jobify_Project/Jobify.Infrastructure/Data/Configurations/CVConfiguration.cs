using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Jobify.Domain.Entities;

namespace Jobify.Infrastructure.Data.Configurations;

public class CVConfiguration : IEntityTypeConfiguration<CV>
{
    public void Configure(EntityTypeBuilder<CV> builder)
    {
        builder.ToTable("CVs");

        builder.HasKey(cv => cv.Id);

        builder.Property(cv => cv.Title)
            .IsRequired()
            .HasMaxLength(200);

        builder.HasOne(cv => cv.JobSeeker)
            .WithMany(js => js.CVs)
            .HasForeignKey(cv => cv.JobSeekerId);

        builder.HasMany(cv => cv.Skills)
            .WithOne(s => s.CV)
            .HasForeignKey(s => s.CVId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(cv => cv.Experiences)
            .WithOne(e => e.CV)
            .HasForeignKey(e => e.CVId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(cv => cv.Certificates)
            .WithOne(c => c.CV)
            .HasForeignKey(c => c.CVId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}