"use strict";
class Matrix {
    rows;
    cols;
    data;
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        this.data = Array.from({ length: rows }, () => Array(cols).fill(0));
    }
    setValue(r, c, v) {
        this.data[r][c] = v;
    }
    fillRandomMatrix() {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                const v = Math.floor(Math.random() * 41) - 20;
                this.setValue(i, j, v);
            }
        }
    }
    fillZeroMatrix() {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                this.setValue(i, j, 0);
            }
        }
    }
    fillIdentityMatrix() {
        if (this.rows !== this.cols) {
            throw new Error('単位行列は正方行列(行=列)でのみ作れます');
        }
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                this.setValue(i, j, i === j ? 1 : 0);
            }
        }
    }
    add(other) {
        if (this.rows !== other.rows || this.cols !== other.cols) {
            throw new Error('サイズが一致しません');
        }
        const result = new Matrix(this.rows, this.cols);
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                result.data[i][j] = this.data[i][j] + other.data[i][j];
            }
        }
        return result;
    }
    subtract(other) {
        if (this.rows !== other.rows || this.cols !== other.cols) {
            throw new Error('サイズが一致しません');
        }
        const result = new Matrix(this.rows, this.cols);
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                result.data[i][j] = this.data[i][j] - other.data[i][j];
            }
        }
        return result;
    }
    multiply(other) {
        if (this.cols !== other.rows) {
            throw new Error('A の列数と B の行数が一致しません');
        }
        const result = new Matrix(this.rows, other.cols);
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < other.cols; j++) {
                let sum = 0;
                for (let k = 0; k < this.cols; k++) {
                    sum += this.data[i][k] * other.data[k][j];
                }
                result.data[i][j] = sum;
            }
        }
        return result;
    }
    scalarMult(k) {
        const result = new Matrix(this.rows, this.cols);
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                result.data[i][j] = k * this.data[i][j];
            }
        }
        return result;
    }
    transpose() {
        const result = new Matrix(this.cols, this.rows);
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                result.data[j][i] = this.data[i][j];
            }
        }
        return result;
    }
    determinant() {
        if (this.rows !== this.cols) {
            throw new Error('det は正方行列でのみ計算できます');
        }
        return Matrix.calcDet(this.data);
    }
    static calcDet(m) {
        const n = m.length;
        if (n === 1)
            return m[0][0];
        if (n === 2)
            return m[0][0] * m[1][1] - m[0][1] * m[1][0];
        let det = 0;
        for (let j = 0; j < n; j++) {
            const minor = m.slice(1).map(row => row.filter((_, c) => c !== j));
            det += (j % 2 === 0 ? 1 : -1) * m[0][j] * Matrix.calcDet(minor);
        }
        return det;
    }
}
class MatrixUI {
    matrix;
    gridID;
    rowsInputID;
    colsInputID;
    constructor(matrix, gridID, rowsInputID, colsInputID) {
        this.matrix = matrix;
        this.gridID = gridID;
        this.rowsInputID = rowsInputID;
        this.colsInputID = colsInputID;
    }
    setMatrix() {
        const rowsA = document.getElementById(this.rowsInputID);
        this.matrix.rows = parseInt(rowsA.value, 10);
        const colsA = document.getElementById(this.colsInputID);
        this.matrix.cols = parseInt(colsA.value, 10);
    }
    buildGrid() {
        const grid = document.getElementById(this.gridID);
        grid.innerHTML = '';
        grid.style.gridTemplateColumns = `repeat(${this.matrix.cols}, minmax(50px, 1fr))`;
        for (let i = 0; i < this.matrix.rows; i++) {
            for (let j = 0; j < this.matrix.cols; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                const input = document.createElement('input');
                input.type = 'number';
                input.placeholder = '0';
                input.dataset.row = String(i);
                input.dataset.col = String(j);
                input.value = String(this.matrix.data[i][j]);
                input.addEventListener('input', () => {
                    const v = parseInt(input.value, 10) || 0;
                    this.matrix.setValue(i, j, v);
                });
                cell.appendChild(input);
                grid.appendChild(cell);
            }
        }
    }
    selectRowAndCol() {
        const rowSelect = document.getElementById(this.rowsInputID);
        const colSelect = document.getElementById(this.colsInputID);
        for (let i = 1; i <= 20; i++) {
            const rowOption = document.createElement("option");
            rowOption.value = String(i);
            rowOption.textContent = String(i);
            if (i === 2)
                rowOption.selected = true;
            rowSelect.appendChild(rowOption);
            const colOption = document.createElement("option");
            colOption.value = String(i);
            colOption.textContent = String(i);
            if (i === 2)
                colOption.selected = true;
            colSelect.appendChild(colOption);
        }
    }
    selectMatrix() {
        const rowsA = document.getElementById(this.rowsInputID);
        const colsA = document.getElementById(this.colsInputID);
        rowsA.addEventListener('change', () => {
            this.setMatrix();
            this.buildGrid();
        });
        colsA.addEventListener('change', () => {
            this.setMatrix();
            this.buildGrid();
        });
    }
    updateInputs() {
        const grid = document.getElementById(this.gridID);
        const inputs = grid.querySelectorAll('input');
        inputs.forEach(input => {
            const r = parseInt(input.dataset.row, 10);
            const c = parseInt(input.dataset.col, 10);
            input.value = String(this.matrix.data[r][c]);
        });
    }
    bindButtons(suffix) {
        document.getElementById(`btn-random-${suffix}`).addEventListener('click', () => {
            this.matrix.fillRandomMatrix();
            this.updateInputs();
        });
        document.getElementById(`btn-zero-${suffix}`).addEventListener('click', () => {
            this.matrix.fillZeroMatrix();
            this.updateInputs();
        });
        document.getElementById(`btn-identity-${suffix}`).addEventListener('click', () => {
            try {
                this.matrix.fillIdentityMatrix();
                this.updateInputs();
            }
            catch (e) {
                alert(e.message);
            }
        });
    }
}
class ResultDisplay {
    container;
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }
    show(result, operationLabel) {
        this.container.innerHTML = '';
        const label = document.createElement('div');
        label.className = 'result-label';
        label.textContent = `${operationLabel} = result [${result.rows}×${result.cols}]`;
        this.container.appendChild(label);
        const matrixEl = this.createMatrixHTML(result);
        this.container.appendChild(matrixEl);
    }
    showScalar(value, operationLabel) {
        this.container.innerHTML = '';
        const label = document.createElement('div');
        label.className = 'result-label';
        label.textContent = `${operationLabel} = ${value}`;
        this.container.appendChild(label);
    }
    showError(message) {
        this.container.innerHTML = '';
        const errorEl = document.createElement('div');
        errorEl.className = 'result-error';
        errorEl.textContent = message;
        this.container.appendChild(errorEl);
    }
    createMatrixHTML(matrix) {
        const wrapper = document.createElement('div');
        wrapper.className = 'matrix-display';
        wrapper.style.display = 'grid';
        wrapper.style.gridTemplateColumns = `repeat(${matrix.cols}, 1fr)`;
        for (let i = 0; i < matrix.rows; i++) {
            for (let j = 0; j < matrix.cols; j++) {
                const cell = document.createElement('div');
                cell.className = 'matrix-cell';
                cell.textContent = String(matrix.data[i][j]);
                wrapper.appendChild(cell);
            }
        }
        return wrapper;
    }
    addCopyButtons(result, onCopyA, onCopyB) {
        const btnRow = document.createElement('div');
        btnRow.className = 'copy-buttons';
        const btnA = document.createElement('button');
        btnA.textContent = '→ A';
        btnA.addEventListener('click', () => onCopyA(result));
        const btnB = document.createElement('button');
        btnB.textContent = '→ B';
        btnB.addEventListener('click', () => onCopyB(result));
        btnRow.appendChild(btnA);
        btnRow.appendChild(btnB);
        this.container.appendChild(btnRow);
    }
}
class Calculator {
    matrixA;
    matrixB;
    display;
    scalarInputID;
    uiA;
    uiB;
    constructor(matrixA, matrixB, display, scalarInputID, uiA, uiB) {
        this.matrixA = matrixA;
        this.matrixB = matrixB;
        this.display = display;
        this.scalarInputID = scalarInputID;
        this.uiA = uiA;
        this.uiB = uiB;
    }
    copyResultMatrix(target, ui, source) {
        target.data = source.data;
        target.rows = source.rows;
        target.cols = source.cols;
        const rowSelect = document.getElementById(ui.rowsInputID);
        const colSelect = document.getElementById(ui.colsInputID);
        rowSelect.value = String(target.rows);
        colSelect.value = String(target.cols);
        ui.buildGrid();
    }
    bindOperation() {
        this.bind('btn-add', 'A + B', () => this.matrixA.add(this.matrixB));
        this.bind('btn-sub', 'A - B', () => this.matrixA.subtract(this.matrixB));
        this.bind('btn-mul', 'A × B', () => this.matrixA.multiply(this.matrixB));
        this.bind('btn-transpose', 'Aᵀ', () => this.matrixA.transpose());
        document.getElementById('btn-add').addEventListener('click', () => this.setDim('section-b', false));
        document.getElementById('btn-sub').addEventListener('click', () => this.setDim('section-b', false));
        document.getElementById('btn-mul').addEventListener('click', () => this.setDim('section-b', false));
        document.getElementById('btn-transpose').addEventListener('click', () => this.setDim('section-b', true));
        document.getElementById('btn-scalar').addEventListener('click', () => this.setDim('section-b', true));
        document.getElementById('btn-det').addEventListener('click', () => this.setDim('section-b', true));
        document.getElementById('btn-scalar').addEventListener('click', () => {
            const kInput = document.getElementById(this.scalarInputID);
            const k = parseInt(kInput.value, 10) || 0;
            try {
                const result = this.matrixA.scalarMult(k);
                this.display.show(result, `${k} · A`);
                this.display.addCopyButtons(result, this.copyResultMatrix.bind(this, this.matrixA, this.uiA), this.copyResultMatrix.bind(this, this.matrixB, this.uiB));
            }
            catch (e) {
                this.display.showError(e.message);
            }
        });
        document.getElementById('btn-det').addEventListener('click', () => {
            try {
                const result = this.matrixA.determinant();
                this.display.showScalar(result, 'det(A)');
            }
            catch (e) {
                this.display.showError(e.message);
            }
        });
    }
    selectScalar() {
        const scalarSelect = document.getElementById(this.scalarInputID);
        for (let i = 1; i <= 20; i++) {
            const option = document.createElement("option");
            option.value = String(i);
            option.textContent = String(i);
            if (i === 2)
                option.selected = true;
            scalarSelect.appendChild(option);
        }
    }
    bind(buttonID, label, operation) {
        document.getElementById(buttonID).addEventListener('click', () => {
            try {
                const result = operation();
                this.display.show(result, label);
                this.display.addCopyButtons(result, this.copyResultMatrix.bind(this, this.matrixA, this.uiA), this.copyResultMatrix.bind(this, this.matrixB, this.uiB));
            }
            catch (e) {
                this.display.showError(e.message);
            }
        });
    }
    setDim(sectionId, dimmed) {
        const section = document.getElementById(sectionId);
        if (dimmed) {
            section.classList.add('dimmed');
        }
        else {
            section.classList.remove('dimmed');
        }
    }
}
const matrixA = new Matrix(2, 2);
const matrixB = new Matrix(2, 2);
const uiA = new MatrixUI(matrixA, 'matrix-a-grid', 'rows-a', 'cols-a');
const uiB = new MatrixUI(matrixB, 'matrix-b-grid', 'rows-b', 'cols-b');
uiA.buildGrid();
uiA.selectMatrix();
uiA.selectRowAndCol();
uiA.bindButtons('a');
uiB.buildGrid();
uiB.selectMatrix();
uiB.selectRowAndCol();
uiB.bindButtons('b');
const display = new ResultDisplay('result-container');
const calculator = new Calculator(matrixA, matrixB, display, 'scalar-k', uiA, uiB);
calculator.bindOperation();
calculator.selectScalar();
