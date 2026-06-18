using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Jobify.Domain.Entities;

namespace Jobify.Infrastructure.Data.Configurations;

public class InterviewConfiguration : IEntityTypeConfiguration<Interview>
{
    public void Configure(EntityTypeBuilder<Interview> builder)
    {
        builder.ToTable("Interviews");

        builder.HasKey(i => i.Id);

        builder.Property(i => i.Title)
            .IsRequired()
            .HasMaxLength(200);

        builder.HasOne(i => i.JobSeeker)
            .WithMany()
            .HasForeignKey(i => i.JobSeekerId);

        builder.HasMany(i => i.Questions)
            .WithOne(q => q.Interview)
            .HasForeignKey(q => q.InterviewId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}