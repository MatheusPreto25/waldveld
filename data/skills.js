window.WALDVELD_TREE = [
  {
    id: "engenharia-computacao",
    shortTitle: "Computação",
    title: "Engenharia da Computação",
    subtitle: "Sistemas, Python & Linux",
    color: "#2563EB",
    icon: "cpu",
    page: "habilidades/engenharia-computacao.html",
    lead: "Arquitetura de sistemas, automação em Python, administração Linux e cibersegurança operacional.",
    cardsText: "Automação e Software|Utilitários e rotinas reprodutíveis com baixa dependência.\nInfraestrutura Linux|Servidores, systemd, observabilidade e diagnóstico de rede.\nSegurança Operacional|Menor privilégio, hardening e trilhas de auditoria.",
    children: [
      {
        id: "python",
        title: "Python",
        subtitle: "Automação & CLI",
        color: "#2563EB",
        icon: "code",
        page: "habilidades/python.html",
        lead: "Automação de rotinas técnicas, processamento de dados estruturados e utilitários de linha de comando.",
        cardsText: "Automação e CLI|Scripts de linha de comando para tarefas recorrentes.\nManipulação de Dados|Leitura, limpeza e cruzamento de bases estruturadas.",
        children: []
      },
      {
        id: "linux",
        title: "Linux",
        subtitle: "Servidores & Redes",
        color: "#2563EB",
        icon: "server",
        page: "habilidades/linux.html",
        lead: "Administração de servidores, systemd, diagnósticos de desempenho, rede local e automação em shell.",
        cardsText: "Serviços e Processos|Supervisão de daemons com systemd e políticas de reinício.\nDiagnóstico e Desempenho|Análise de logs via journald, CPU, memória e sockets.",
        children: [
          {
            id: "ciberseguranca",
            title: "Cibersegurança",
            subtitle: "Hardening & Acesso",
            color: "#D97706",
            icon: "shield",
            page: "habilidades/ciberseguranca.html",
            lead: "Princípio do menor privilégio, endurecimento de hosts Linux e redução de superfície de exposição.",
            cardsText: "Hardening de Hosts|Endurecimento de SSH, políticas de sudo e permissões.\nAuditoria|Centralização de logs de autenticação e rastreabilidade.",
            children: []
          }
        ]
      }
    ]
  },
  {
    id: "engenharia-dados",
    shortTitle: "Dados",
    title: "Engenharia de Dados",
    subtitle: "Pipelines & Governança",
    color: "#EAB308",
    icon: "database",
    page: "habilidades/engenharia-dados.html",
    lead: "Pipelines de ingestão e transformação, modelagem analítica, qualidade e governança de dados.",
    cardsText: "Ingestão e Padronização|Pipelines versionados para coleta, limpeza e normalização.\nModelagem Analítica|Estruturas relacionais e dimensionais para consultas rápidas.",
    children: []
  },
  {
    id: "saude",
    shortTitle: "Saúde",
    title: "Saúde",
    subtitle: "Clínica, Risco & Lab",
    color: "#0E9F6E",
    icon: "heart",
    page: "habilidades/saude.html",
    lead: "Integração entre engenharia clínica, biologia molecular e análise de risco e crédito em saúde.",
    cardsText: "Tecnologia Hospitalar|Disponibilidade, manutenção preventiva e conformidade normativa.\nSustentabilidade Econômica|Risco e crédito considerando glosas e ciclo de faturamento.",
    children: [
      {
        id: "engenharia-clinica",
        title: "Engenharia Clínica",
        subtitle: "Tecnologia Hospitalar",
        color: "#0E9F6E",
        icon: "activity",
        page: "habilidades/engenharia-clinica.html",
        lead: "Gestão do ciclo de vida de tecnologia médico-hospitalar, calibração e conformidade normativa.",
        cardsText: "Ciclo de Vida|Aquisição técnica, comissionamento e rastreabilidade patrimonial.\nManutenção e Calibração|Planos preventivos, metrologia e indicadores.",
        children: []
      },
      {
        id: "risco-credito-saude",
        title: "Análise de Risco e Crédito em Saúde",
        subtitle: "Operações de Saúde",
        color: "#0E9F6E",
        icon: "chart",
        page: "habilidades/risco-credito-saude.html",
        lead: "Avaliação quantitativa de risco assistencial e de crédito para prestadores, clínicas e operadoras.",
        cardsText: "Ciclo de Receita e Glosas|Fluxo entre produção assistencial, auditoria e recebimento.\nModelagem Quantitativa|Critérios objetivos de pontuação para decisões de crédito.",
        children: []
      },
      {
        id: "biologia-molecular",
        title: "Biologia Molecular",
        subtitle: "Diagnóstico & Lab",
        color: "#0E9F6E",
        icon: "dna",
        page: "habilidades/biologia-molecular.html",
        lead: "Leitura crítica de metodologias moleculares, fluxos laboratoriais e sistemas de informação.",
        cardsText: "Metodologias Moleculares|Amplificação, detecção e análise de ácidos nucleicos.\nDados Laboratoriais|Padronização de registros e integração com sistemas.",
        children: []
      }
    ]
  },
  {
    id: "telecomunicacoes-redes",
    shortTitle: "Telecom",
    title: "Telecomunicações e Redes",
    subtitle: "Conectividade IP",
    color: "#0891B2",
    icon: "radio",
    page: "habilidades/telecomunicacoes-redes.html",
    lead: "Arquitetura de redes IP, conectividade de alta disponibilidade e redes de acesso abertas em Open RAN.",
    cardsText: "Arquitetura IP|Endereçamento, roteamento, segmentação e diagnóstico.\nAcesso Desagregado|Interfaces abertas entre componentes de rádio e processamento.",
    children: [
      {
        id: "open-ran",
        title: "Open RAN",
        subtitle: "RU · DU · CU & RIC",
        color: "#0891B2",
        icon: "network",
        page: "habilidades/open-ran.html",
        lead: "Arquiteturas abertas de acesso por rádio (RU, DU e CU), interoperabilidade e controladores RIC.",
        cardsText: "Desagregação RU, DU e CU|Divisão funcional e requisitos de transporte fronthaul/midhaul.\nAutomação via RIC|Otimização programática de recursos de rádio.",
        children: []
      }
    ]
  }
];