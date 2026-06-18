using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Jobify.Domain.Entities;

namespace Jobify.Infrastructure.Data.Configurations;

public class JobSeekerConfiguration : IEntityTypeConfiguration<JobSeeker>
{
    public void Configure(EntityTypeBuilder<JobSeeker> builder)
    {
        builder.ToTable("JobSeekers");

        builder.HasKey(js => js.Id);

        builder.Property(js => js.Phone)
            .HasMaxLength(20);

        builder.Property(js => js.Title)
            .HasMaxLength(100);

        builder.Property(js => js.Summary)
            .HasMaxLength(500);

        builder.HasOne(js => js.User)
            .WithOne(u => u.JobSeeker)
            .HasForeignKey<JobSeeker>(js => js.UserId);

        builder.HasMany(js => js.CVs)
            .WithOne(cv => cv.JobSeeker)
            .HasForeignKey(cv => cv.JobSeekerId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(js => js.Connections)
            .WithOne(c => c.JobSeeker)
            .HasForeignKey(c => c.JobSeekerId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}