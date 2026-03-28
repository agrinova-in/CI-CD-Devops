pipeline {
  agent any

  tools {
    nodejs 'node20'
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Install & Test') {
      steps {
        sh 'cd apps/security && npm install'
        sh 'cd apps/api && npm install'
        sh 'cd apps/api && npm test'
      }
    }

    stage('Build Docker Images') {
      steps {
        sh 'docker build -t api ./apps/api'
        sh 'docker build -t security ./apps/security'
      }
    }

    stage('Deploy') {
      steps {
        sh 'docker compose down || true'
        sh 'docker compose up -d --build'
      }
    }
  }

  post {
    success { echo 'Pipeline succeeded' }
    failure  { echo 'Pipeline failed' }
  }
}