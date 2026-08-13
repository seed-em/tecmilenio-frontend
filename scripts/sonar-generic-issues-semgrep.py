#!/usr/bin/env python3
"""
Convierte el JSON nativo de Semgrep al formato SonarQube Generic Issue Import
(sonar.externalIssuesReportPaths):
https://docs.sonarsource.com/sonarqube-community-build/analyzing-source-code/importing-external-issues/generic-issue-import-format/

Uso: python3 scripts/sonar-generic-issues-semgrep.py reporte1.json [reporte2.json ...] > sonar-external-issues-semgrep.json

Semgrep reporta "path" ya relativo a la raíz del proyecto cuando se invoca con
paths relativos como argumento — no hace falta recortar ningún prefijo absoluto aquí.
"""
import json
import sys

# (severity Sonar, impact severity) por severity nativa de Semgrep.
SEVERITY_MAP = {
    "ERROR": ("CRITICAL", "HIGH"),
    "WARNING": ("MAJOR", "MEDIUM"),
    "INFO": ("MINOR", "LOW"),
}


def main():
    results = []
    for path in sys.argv[1:]:
        with open(path) as f:
            results.extend(json.load(f).get("results", []))

    rules = {}
    issues = []

    for result in results:
        check_id = result.get("check_id", "semgrep.generic")
        extra = result.get("extra", {})
        metadata = extra.get("metadata", {})
        # metadata.category distingue reglas de seguridad (p/security-audit,
        # p/owasp-top-ten) de reglas de buenas prácticas generales (p/javascript, p/typescript, p/react).
        is_security = metadata.get("category") == "security"
        severity, impact_severity = SEVERITY_MAP.get(extra.get("severity", "WARNING"), ("MAJOR", "MEDIUM"))

        if check_id not in rules:
            rules[check_id] = {
                "id": check_id,
                "name": check_id,
                "description": (extra.get("message") or "Semgrep finding")[:500],
                "engineId": "semgrep",
                "cleanCodeAttribute": "TRUSTWORTHY" if is_security else "CONVENTIONAL",
                "type": "VULNERABILITY" if is_security else "CODE_SMELL",
                "severity": severity,
                "impacts": [{
                    "softwareQuality": "SECURITY" if is_security else "MAINTAINABILITY",
                    "severity": impact_severity,
                }],
            }

        issues.append({
            "ruleId": check_id,
            "primaryLocation": {
                "message": extra.get("message", ""),
                "filePath": result.get("path", ""),
                "textRange": {
                    "startLine": max(1, result.get("start", {}).get("line", 1)),
                },
            },
        })

    json.dump({"rules": list(rules.values()), "issues": issues}, sys.stdout, indent=2, ensure_ascii=False)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
