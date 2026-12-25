import { DataTable } from "../../components/DataTable";
import { Viewport } from "../../components/Viewport";
import { BENCH_INTRO, BENCH_TABLES } from "../../data/benchmarks";
import { up } from "../../data/site";
import benchmarksImg from "../../../assets/readme-benchmarks.png";

export default function Benchmarks() {
  return (
    <>
      <p>{BENCH_INTRO}</p>

      <Viewport
        className="my-6"
        src={benchmarksImg}
        alt="项目 README 中的 12 模型基准结果图"
        meta="README 配图"
        caption="README 的基准结果图：12 个模型的 IoU 与 token 降幅，以及 67 组配对试验的汇总。"
      />

      {BENCH_TABLES.map((table) => (
        <section key={table.id}>
          <h2 id={table.id}>{table.title}</h2>
          {table.intro ? <p>{table.intro}</p> : null}
          <DataTable
            columns={table.columns}
            rows={table.rows}
            emphasis={table.emphasis}
            numeric={table.numeric}
            footnotes={table.footnotes}
            dense={table.columns.length > 5}
            hint={table.columns.length > 5 ? "表格较宽，可横向滚动查看全部列。" : undefined}
          />
        </section>
      ))}

      <h2 id="logs">完整日志与方法</h2>
      <ul>
        <li>
          <a href={up("docs/EXTENDED_BENCHMARK_REPORT.md")} target="_blank" rel="noreferrer">
            扩展基准报告
          </a>
        </li>
        <li>
          <a href={up("docs/VERIFICATION_REPORT.md")} target="_blank" rel="noreferrer">
            独立验证报告
          </a>
        </li>
        <li>
          <a href={up("bench/results/stress_matrix_100.json")} target="_blank" rel="noreferrer">
            100 场景压力矩阵结果（JSON）
          </a>
        </li>
        <li>
          <a href={up("bench/stress_matrix_100.py")} target="_blank" rel="noreferrer">
            压力矩阵脚本
          </a>
        </li>
      </ul>
    </>
  );
}
