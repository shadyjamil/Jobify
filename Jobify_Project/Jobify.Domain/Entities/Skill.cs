using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Domain.Entities
{
    public class Skill : BaseEntity
    {
        public string Name { get; set; } = string.Empty; // اسم المهارة (مثلاً: C#, React, إدارة مشاريع)

        public int? CVId { get; set; } // المهارة دي تابعة لـ CV معين (لو المهارة خاصة بسيرة ذاتية واحدة)
        public CV? CV { get; set; }
    }
}
