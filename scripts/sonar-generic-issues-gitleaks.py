#!/usr/bin/env python3
"""
Convierte el JSON nativo de Gitleaks al formato SonarQube Generic Issue Import
(sonar.externalIssuesReportPaths):
https://docs.sonarsource.com/sonarqube-community-build/analyzing-source-code/importing-external-issues/generic-issue-import-format/

Uso: python3 scripts/sonar-generic-issues-gitleaks.py reporte1.json [reporte2.json ...] > sonar-external-issues-gitleaks.json

IMPORTANTE: el JSON nativo de Gitleaks trae el secreto encontrado en texto plano
en los campos "Secret"/"Match". Este script SIEMPRE lo redacta antes de escribir
cualquier salida — ni el job de CI ni el dashboard de Sonar deben terminar con el
valor real del secreto, que suele tener más gente con acceso que el repo.
"""
import json
import sys


def redact(secret):
    if not secret:
        return "(vacío)"
    if len(secret) <= 8:
        return "*" * len(secret)
    return f"{secret[:2]}…{secret[-2:]} ({len(secret)} caracteres)"


def main():
    findings = []
    for path in sys.argv[1:]:
        with open(path) as f:
            content = f.read().strip()
        if not content:
            continue
        findings.extend(json.loads(content))

    rules = {}
    issues = []

    for finding in findings:
        rule_id = f"gitleaks:{finding.get('RuleID', 'generic')}"

        if rule_id not in rules:
            rules[rule_id] = {
                "id": rule_id,
                "name": finding.get("RuleID", "gitleaks finding"),
                "description": finding.get("Description", "Secreto detectado por Gitleaks"),
                "engineId": "gitleaks",
                "cleanCodeAttribute": "TRUSTWORTHY",
                "type": "VULNERABILITY",
                "severity": "BLOCKER",
                "impacts": [{"softwareQuality": "SECURITY", "severity": "HIGH"}],
            }

        issues.append({
            "ruleId": rule_id,
            "primaryLocation": {
                "message": (
                    f"Posible secreto expuesto ({finding.get('RuleID', 'generic')}): "
                    f"{redact(finding.get('Secret', ''))}. Rotar la credencial — "
                    f"ver el archivo directo para el valor real (con acceso autorizado)."
                ),
                "filePath": finding.get("File", ""),
                "textRange": {
                    "startLine": max(1, finding.get("StartLine", 1)),
                },
            },
        })

    json.dump({"rules": list(rules.values()), "issues": issues}, sys.stdout, indent=2, ensure_ascii=False)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
