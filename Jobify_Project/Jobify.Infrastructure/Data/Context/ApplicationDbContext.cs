using Microsoft.EntityFrameworkCore;
using Jobify.Domain.Entities;

namespace Jobify.Infrastructure.Data.Context;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    // DbSets لكل Entity في Domain
    public DbSet<User> Users { get; set; }
    public DbSet<JobSeeker> JobSeekers { get; set; }
    public DbSet<Company> Companies { get; set; }
    public DbSet<CV> CVs { get; set; }
    public DbSet<Skill> Skills { get; set; }
    public DbSet<Experience> Experiences { get; set; }
    public DbSet<Certificate> Certificates { get; set; }
    public DbSet<Interview> Interviews { get; set; }
    public DbSet<InterviewQuestion> InterviewQuestions { get; set; }
    public DbSet<Connection> Connections { get; set; }
    public DbSet<JobPost> JobPosts { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);
    }
}