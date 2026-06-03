class Matrix{
  rows: number;
  cols: number;
  data: number[][];

  constructor(rows:number,cols:number){
 
    this.rows=rows;
    this.cols=cols;
    this.data=Array.from({length:rows}, () => Array(cols).fill(0));
  }

  setValue(r: number, c: number, v: number): void{
      this.data[r][c] = v;
   }

  resize(newRows: number, newCols: number): void {
   const newData = Array.from({length: newRows}, (_, i) =>
    Array.from({length: newCols}, (_, j) =>
      (i < this.rows && j < this.cols) ? this.data[i][j] : 0
    )
  );
   this.rows = newRows;
   this.cols = newCols;
   this.data = newData;
    }


  fillRandomMatrix():void{
       for (let i = 0; i < this.rows; i++) {
         for (let j = 0; j < this.cols; j++) {
           const v = Math.floor(Math.random() * 41) - 20;
           this.setValue(i, j, v);
         } 
       }
       
     }

   fillZeroMatrix(): void {
        for (let i = 0; i < this.rows; i++) {
         for (let j = 0; j < this.cols; j++) {
           this.setValue(i, j, 0);
          }
        }
        
      }

    fillIdentityMatrix(): void {
        if (this.rows !== this.cols) {
        throw new Error('単位行列は正方行列(行=列)でのみ作れます');
      }
        for (let i = 0; i < this.rows; i++) {
         for (let j = 0; j < this.cols; j++) {
          this.setValue(i, j, i === j ? 1 : 0);
          }
        }
  
       }

    add(other: Matrix): Matrix {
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

    subtract(other: Matrix): Matrix {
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

    multiply(other: Matrix): Matrix {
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

    scalarMult(k: number): Matrix {
      const result = new Matrix(this.rows, this.cols);
      for (let i = 0; i < this.rows; i++) {
        for (let j = 0; j < this.cols; j++) {
          result.data[i][j] = k * this.data[i][j];
      }
    }
      return result;
    }

  transpose(): Matrix {
    const result = new Matrix(this.cols, this.rows);
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        result.data[j][i] = this.data[i][j];
      }
    }
    return result;
  }



  inverse(): Matrix {
  if (this.rows !== this.cols) {
    throw new Error('逆行列は正方行列でのみ計算できます');
  }
  if (this.rows > 8) {
    throw new Error('余因子法での逆行列は 8×8 以下でのみ計算できます');
  }

  const det = Matrix.calcDet(this.data);

  // 浮動小数点誤差を考慮して 0 判定
  if (Math.abs(det) < 1e-10) {
    throw new Error('det(A) = 0 のため逆行列は存在しません (特異行列)');
  }

  const n = this.rows;
  const result = new Matrix(n, n);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      // (i, j) の小行列: 行 i と列 j を除外
      const minor = this.data
        .filter((_, r) => r !== i)
        .map(row => row.filter((_, c) => c !== j));

      // 余因子 = (-1)^(i+j) × det(minor)
      const cofactor = ((i + j) % 2 === 0 ? 1 : -1) * Matrix.calcDet(minor);

      // ★ ここがミソ: 転置するので (j, i) に書き込む
      result.data[j][i] = cofactor / det;
    }
  }
  return result;

}

  determinant(): number {
    if (this.rows !== this.cols) {
      throw new Error('det は正方行列でのみ計算できます');
    }
    if (this.rows > 8) {
      throw new Error('det は 8×8 以下でのみ計算できます（計算量爆発のため）');
    }
   return Matrix.calcDet(this.data);
  }

  private static calcDet(m: number[][]): number {
    const n = m.length;
    if (n === 1) return m[0][0];
    if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];

    let det = 0;
    for (let j = 0; j < n; j++) {
      const minor = m.slice(1).map(row => row.filter((_, c) => c !== j));
      det += (j % 2 === 0 ? 1 : -1) * m[0][j] * Matrix.calcDet(minor);
    }
    return det;
  }
} 



class MatrixUI{

      matrix: Matrix;       
      gridID: string;
      rowsInputID: string;
      colsInputID: string;

      constructor(matrix: Matrix, gridID: string, rowsInputID: string, colsInputID: string) {
         this.matrix = matrix;
         this.gridID = gridID;
         this.rowsInputID = rowsInputID;
         this.colsInputID = colsInputID;
       }

      setMatrix():void{
 
         const rowsA = document.getElementById(this.rowsInputID) as HTMLInputElement;
         const colsA = document.getElementById(this.colsInputID) as HTMLInputElement;
         const newRows = parseInt(rowsA.value, 10);
         const newCols = parseInt(colsA.value, 10);
         this.matrix.resize(newRows, newCols);
       
       }

      buildGrid():void{

       const grid = document.getElementById(this.gridID)!;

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
      


            input.addEventListener('input',()=>{
                const v = parseFloat(input.value) ||0;
                this.matrix.setValue(i,j,v);
            });

            cell.appendChild(input);
            grid.appendChild(cell);
        }
       }
     }


    selectRowAndCol():void{

      const rowSelect = document.getElementById(this.rowsInputID)as HTMLSelectElement;
      const colSelect = document.getElementById(this.colsInputID)as HTMLSelectElement;

    
       for (let i = 1; i <= 20; i++) {

        const rowOption = document.createElement("option");
        rowOption.value = String(i);
        rowOption.textContent = String(i);
        if(i === 2 )rowOption.selected = true;
        rowSelect.appendChild(rowOption);
        
        const colOption = document.createElement("option");
        colOption.value = String(i);
        colOption.textContent = String(i);
        if(i === 2)colOption.selected = true;
        colSelect.appendChild(colOption);

    }
    }

   selectMatrix():void{
        
     const rowsA = document.getElementById(this.rowsInputID) as HTMLInputElement;
     const colsA = document.getElementById(this.colsInputID) as HTMLInputElement;

     rowsA.addEventListener('change', () => {
        this.setMatrix();
        this.buildGrid();

    });

     colsA.addEventListener('change', () =>{
        this.setMatrix();
        this.buildGrid();
      });  

     }

     private updateInputs(): void{
   
        const grid = document.getElementById(this.gridID)!;
        const inputs = grid.querySelectorAll<HTMLInputElement>('input');
        inputs.forEach(input => {
            const r = parseInt(input.dataset.row!,10);
            const c = parseInt(input.dataset.col!,10);

            input.value=String(this.matrix.data[r][c]);

        });
     }


     bindButtons(suffix: string):void{
  
        document.getElementById(`btn-random-${suffix}`)!.addEventListener('click',()=>{
            this.matrix.fillRandomMatrix(); 
            this.updateInputs();
        });

        document.getElementById(`btn-zero-${suffix}`)!.addEventListener('click',()=>{
            
            this.matrix.fillZeroMatrix();

            this.updateInputs();
        });

        document.getElementById(`btn-identity-${suffix}`)!.addEventListener('click',()=>{
            
           try{
            this.matrix.fillIdentityMatrix();
            this.updateInputs();
           }
           catch(e){
            alert((e as Error).message);
           }
        });

     }
}


class ResultDisplay{

 private container: HTMLElement;

 constructor(containerId:string){
    this.container = document.getElementById(containerId)!;
 }

 private formatNumber(v: number): string {
    if (Math.abs(v - Math.round(v)) < 1e-9) {
      return String(Math.round(v));
    }
    return v.toFixed(4);
  }

 show(result: Matrix,operationLabel: string):void{
 
    this.container.innerHTML = '';
    const label = document.createElement('div');
    label.className = 'result-label';
    label.textContent = `${operationLabel} = result [${result.rows}×${result.cols}]`;
    this.container.appendChild(label);
    const matrixEl = this.createMatrixHTML(result);
    this.container.appendChild(matrixEl);
  }

  showScalar(value: number,operationLabel: string):void{
  
     this.container.innerHTML = '';
     const label = document.createElement('div');
     label.className = 'result-label';
     label.textContent = `${operationLabel} = ${this.formatNumber(value)}`; 
     this.container.appendChild(label);

  }

  showError(message: string): void{
  
    this.container.innerHTML = '';
    const errorEl = document.createElement('div');
    errorEl.className = 'result-error';
    errorEl.textContent = message;
    this.container.appendChild(errorEl);

  }

   private createMatrixHTML(matrix: Matrix): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'matrix-display';
    
    wrapper.style.display = 'grid';
    wrapper.style.gridTemplateColumns = `repeat(${matrix.cols}, 1fr)`;

    for (let i = 0; i < matrix.rows; i++) {
      for (let j = 0; j < matrix.cols; j++) {
        const cell = document.createElement('div');
        cell.className = 'matrix-cell';
        cell.textContent = this.formatNumber(matrix.data[i][j]);
        wrapper.appendChild(cell);
      }
    }
    return wrapper;
   }
 
   addCopyButtons(result: Matrix,onCopyA: (m:Matrix) => void,onCopyB:  (m:Matrix) => void): void{

    const btnRow = document.createElement('div');
    btnRow.className = 'copy-buttons';

    const btnA = document.createElement('button');
    btnA.textContent = '→ A';
    btnA.addEventListener('click',()=>onCopyA(result));

    const btnB = document.createElement('button');
    btnB.textContent = '→ B';
    btnB.addEventListener('click',()=>onCopyB(result));

    btnRow.appendChild(btnA);
    btnRow.appendChild(btnB);
    this.container.appendChild(btnRow);
   }
  }



class Calculator{

    matrixA: Matrix;
    matrixB: Matrix;
    display: ResultDisplay;
    scalarInputID :string;
    uiA: MatrixUI;
    uiB: MatrixUI;

    constructor(matrixA: Matrix, matrixB: Matrix, display: ResultDisplay,scalarInputID :string, uiA: MatrixUI,uiB: MatrixUI) {
      this.matrixA = matrixA;
      this.matrixB = matrixB;
      this.display = display;
      this.scalarInputID = scalarInputID;
      this.uiA = uiA;
      this.uiB = uiB;

    }

     private copyResultMatrix(target:Matrix,ui :MatrixUI,source:Matrix){
        
        target.data = source.data.map(row => [...row]);
        target.rows    = source.rows ;
        target.cols     = source.cols ;

        const rowSelect = document.getElementById(ui.rowsInputID) as HTMLSelectElement;
        const colSelect = document.getElementById(ui.colsInputID) as HTMLSelectElement;
        rowSelect.value = String(target.rows);
        colSelect.value = String(target.cols);
    
        ui.buildGrid();

      }

    bindOperation(): void{

      this.bind('btn-add','A + B',()=>this.matrixA.add(this.matrixB));
      this.bind('btn-sub','A - B',()=>this.matrixA.subtract(this.matrixB));
      this.bind('btn-mul','A × B',()=>this.matrixA. multiply(this.matrixB));
      this.bind('btn-transpose','Aᵀ',()=>this.matrixA.transpose());
      this.bind('btn-inv', 'A⁻¹', () => this.matrixA.inverse());    
    
      document.getElementById('btn-scalar')!.addEventListener('click', () => {
        const kInput = document.getElementById(this.scalarInputID) as HTMLInputElement;
        const k = parseFloat(kInput.value) || 0;
         try {
           const result = this.matrixA.scalarMult(k);
           this.display.show(result, `${k} · A`);
           this.display.addCopyButtons( result,
             this.copyResultMatrix.bind(this, this.matrixA, this.uiA),
             this.copyResultMatrix.bind(this, this.matrixB, this.uiB)
        );
         } catch (e) {
         this.display.showError((e as Error).message);
        }
       });

      document.getElementById('btn-det')!.addEventListener('click', () => {
        try {
          const result = this.matrixA.determinant();
          this.display.showScalar(result, 'det(A)');
        } catch (e) {
            this.display.showError((e as Error).message);
        }
       });

    }


  private bind(buttonID:string,label: string,operation: () => Matrix):void{
 
    document.getElementById(buttonID)!.addEventListener('click',()=>{
         
     try{
       const result = operation();
       this.display.show(result, label);
       this.display.addCopyButtons(result,
       (m: Matrix) => this.copyResultMatrix(this.matrixA, this.uiA, m),
       (m: Matrix) => this.copyResultMatrix(this.matrixB, this.uiB, m)
        );
       }catch(e) {
          this.display.showError((e as Error).message);
       } 
      });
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
const calculator = new Calculator(matrixA, matrixB, display, 'scalar-k',uiA,uiB);
calculator.bindOperation();
