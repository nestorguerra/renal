// Global state
let currentStep = 1;
let patientData = {};
let exclusionCriteria = {};
let evaluations = {};

function updateProgress() {
    const progress = (currentStep / 4) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

function showStep(step) {
    // Hide all steps
    for (let i = 1; i <= 4; i++) {
        document.getElementById('step' + i).classList.add('hidden');
    }
    
    // Show current step
    document.getElementById('step' + step).classList.remove('hidden');
    document.getElementById('step' + step).classList.add('fade-in');
    
    currentStep = step;
    updateProgress();
    updateNavigation();
}

function updateNavigation() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    prevBtn.disabled = currentStep === 1;
    
    if (currentStep === 4) {
        nextBtn.style.display = 'none';
    } else {
        nextBtn.style.display = 'block';
        nextBtn.textContent = currentStep === 3 ? 'Finalizar' : 'Siguiente';
    }
}

function nextStep(step) {
    if (step === 2) {
        // Validate patient data
        const name = document.getElementById('patientName').value;
        const age = document.getElementById('patientAge').value;
        const hc = document.getElementById('patientHC').value;
        const ercStage = document.getElementById('ercStage').value;
        
        if (!name || !age || !hc || !ercStage) {
            alert('Por favor complete todos los campos obligatorios.');
            return;
        }
        
        patientData = {
            name: name,
            age: parseInt(age),
            hc: hc,
            ercStage: ercStage,
            etiology: document.getElementById('ercEtiology').value
        };
    }
    
    showStep(step);
}

function prevStep() {
    if (currentStep > 1) {
        showStep(currentStep - 1);
    }
}

function nextStepAuto() {
    if (currentStep < 4) {
        if (currentStep === 1) {
            nextStep(2);
        } else if (currentStep === 2) {
            // Check if all exclusion criteria are evaluated
            const criteriaKeys = ['lifeExpectancy', 'bmi', 'psychiatric', 'substance', 'infection', 'malignancy'];
            const allEvaluated = criteriaKeys.every(key => exclusionCriteria[key] !== undefined);
            
            if (!allEvaluated) {
                alert('Por favor evalúe todos los criterios de exclusión.');
                return;
            }
            
            nextStep(3);
        } else if (currentStep === 3) {
            nextStep(4);
            updateSummary();
        }
    }
}

function setCriteria(button, criteria, value) {
    // Reset buttons in this group
    const parent = button.parentElement;
    const buttons = parent.querySelectorAll('.criteria-btn');
    buttons.forEach(btn => {
        btn.classList.remove('yes', 'no');
        btn.classList.add('inactive');
    });
    
    // Set active button
    button.classList.remove('inactive');
    button.classList.add(value);
    
    exclusionCriteria[criteria] = value;
    
    // Check for exclusions
    checkExclusionStatus();
}

function checkExclusionStatus() {
    const hasExclusion = Object.values(exclusionCriteria).includes('yes');
    const alertDiv = document.getElementById('exclusionAlert');
    
    if (hasExclusion) {
        alertDiv.classList.remove('hidden');
    } else {
        alertDiv.classList.add('hidden');
    }
}

function toggleCheckbox(item, evaluationId) {
    const checkbox = item.querySelector('input[type="checkbox"]');
    checkbox.checked = !checkbox.checked;
    
    if (checkbox.checked) {
        item.classList.add('checked');
        evaluations[evaluationId] = true;
    } else {
        item.classList.remove('checked');
        evaluations[evaluationId] = false;
    }
}

function updateSummary() {
    document.getElementById('summaryName').textContent = patientData.name;
    document.getElementById('summaryAge').textContent = patientData.age + ' años';
    document.getElementById('summaryERC').textContent = 'Estadio ' + patientData.ercStage;
    
    const completedEvals = Object.values(evaluations).filter(val => val === true).length;
    document.getElementById('summaryEvaluations').textContent = completedEvals + '/12';
    
    // Determine final status
    const hasExclusion = Object.values(exclusionCriteria).includes('yes');
    const statusElement = document.getElementById('finalStatus');
    const recommendationElement = document.getElementById('finalRecommendation');
    
    if (hasExclusion) {
        statusElement.textContent = 'No elegible';
        statusElement.className = 'status-badge status-ineligible';
        recommendationElement.innerHTML = '<strong>No elegible para trasplante.</strong> El paciente presenta criterios de exclusión absolutos.';
        recommendationElement.className = 'alert alert-danger';
    } else if (completedEvals >= 10) {
        statusElement.textContent = 'Elegible';
        statusElement.className = 'status-badge status-eligible';
        recommendationElement.innerHTML = '<strong>Candidato elegible.</strong> Se recomienda inclusión en lista de espera de trasplante renal.';
        recommendationElement.className = 'alert alert-success';
    } else {
        statusElement.textContent = 'Requiere evaluación';
        statusElement.className = 'status-badge status-review';
        recommendationElement.innerHTML = '<strong>Evaluación incompleta.</strong> Complete las evaluaciones pendientes antes de tomar una decisión.';
        recommendationElement.className = 'alert alert-warning';
    }
}

function generateReport() {
    const hasExclusion = Object.values(exclusionCriteria).includes('yes');
    const completedEvals = Object.values(evaluations).filter(val => val === true).length;
    
    let reportHTML = `
        <div class="summary-grid">
            <div class="summary-item">
                <div class="summary-label">Paciente:</div>
                <div class="summary-value">${patientData.name}</div>
            </div>
            <div class="summary-item">
                <div class="summary-label">HC:</div>
                <div class="summary-value">${patientData.hc}</div>
            </div>
            <div class="summary-item">
                <div class="summary-label">Edad:</div>
                <div class="summary-value">${patientData.age} años</div>
            </div>
            <div class="summary-item">
                <div class="summary-label">ERC:</div>
                <div class="summary-value">Estadio ${patientData.ercStage}</div>
            </div>
        </div>
        
        <h4 style="margin-top: 20px; color: #2c5aa0;">Criterios de Exclusión:</h4>
        <ul style="margin: 10px 0; padding-left: 20px;">
    `;
    
    const exclusionLabels = {
        lifeExpectancy: 'Esperanza de vida < 1 año',
        bmi: 'IMC ≥ 40 kg/m²',
        psychiatric: 'Enfermedad psiquiátrica no controlada',
        substance: 'Consumo activo de drogas/alcohol',
        infection: 'Infección activa',
        malignancy: 'Neoplasia maligna activa'
    };
    
    Object.keys(exclusionLabels).forEach(key => {
        const status = exclusionCriteria[key] === 'yes' ? '✗ Presente' : '✓ Ausente';
        const color = exclusionCriteria[key] === 'yes' ? 'color: #f44336' : 'color: #4CAF50';
        reportHTML += `<li><span style="${color}">${status}</span> - ${exclusionLabels[key]}</li>`;
    });
    
    reportHTML += `</ul>
        <h4 style="margin-top: 20px; color: #2c5aa0;">Evaluaciones Completadas: ${completedEvals}/12</h4>
        
        <div style="margin-top: 20px; padding: 15px; border-radius: 8px; ${hasExclusion ? 'background: #f8d7da; color: #721c24' : completedEvals >= 10 ? 'background: #d4edda; color: #155724' : 'background: #fff3cd; color: #856404'}">
            <strong>RECOMENDACIÓN:</strong><br>
            ${hasExclusion ? 'Paciente NO ELEGIBLE para trasplante renal debido a criterios de exclusión absolutos.' : 
              completedEvals >= 10 ? 'Paciente ELEGIBLE para inclusión en lista de espera de trasplante renal.' : 
              'Completar evaluaciones pendientes antes de tomar decisión final.'}
        </div>
        
        <p style="margin-top: 20px; font-size: 12px; color: #666;">
            Fecha: ${new Date().toLocaleDateString('es-ES')}<br>
            Hospital Universitario de Salamanca<br>
            Servicio de Nefrología
        </p>
    `;
    
    document.getElementById('reportContent').innerHTML = reportHTML;
    document.getElementById('reportModal').classList.add('show');
}

function closeModal() {
    document.getElementById('reportModal').classList.remove('show');
}

function startOver() {
    if (confirm('¿Está seguro de que desea iniciar una nueva evaluación? Se perderán todos los datos actuales.')) {
        // Reset all data
        patientData = {};
        exclusionCriteria = {};
        evaluations = {};
        
        // Reset forms
        document.querySelectorAll('.form-input').forEach(input => input.value = '');
        document.querySelectorAll('.checkbox-item').forEach(item => {
            item.classList.remove('checked');
            item.querySelector('input').checked = false;
        });
        document.querySelectorAll('.criteria-btn').forEach(btn => {
            btn.classList.remove('yes', 'no');
            btn.classList.add('inactive');
        });
        
        // Hide alerts
        document.getElementById('exclusionAlert').classList.add('hidden');
        
        // Go to first step
        showStep(1);
    }
}

// Initialize app after DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    showStep(1);
});
