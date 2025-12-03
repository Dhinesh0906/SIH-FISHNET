#!/bin/bash
set -e

echo "=========================================="
echo "WebLLM WASM Runtime Build Script"
echo "Model: Phi-3-mini-128k-instruct-q4f16_1-MLC"
echo "=========================================="

# Get the script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Step 1: Install ALL required dependencies
echo ""
echo "Step 1: Installing dependencies..."
sudo apt update
sudo apt install -y build-essential cmake git python3 python3-pip python3-venv llvm-15 llvm-15-dev libxml2-dev curl wget unzip ninja-build

# Step 2: Install Emscripten (emsdk) for WASM builds
echo ""
echo "Step 2: Installing Emscripten..."
if [ ! -d "emsdk" ]; then
  git clone https://github.com/emscripten-core/emsdk.git
fi
cd emsdk
./emsdk install latest
./emsdk activate latest
source ./emsdk_env.sh
cd ..

# Step 3: Clone the mlc-ai repositories
echo ""
echo "Step 3: Cloning MLC-AI repositories..."
if [ ! -d "mlc-llm" ]; then
  git clone --recursive https://github.com/mlc-ai/mlc-llm.git
fi
if [ ! -d "web-llm" ]; then
  git clone https://github.com/mlc-ai/web-llm.git
fi

# Step 4: Create and activate a Python virtual environment
echo ""
echo "Step 4: Setting up Python virtual environment..."
if [ ! -d "mlc-venv" ]; then
  python3 -m venv mlc-venv
fi
source mlc-venv/bin/activate
pip install --upgrade pip
pip install -r mlc-llm/requirements.txt

# Step 5: Generate a valid TVM config.cmake inside mlc-llm/3rdparty/tvm/
echo ""
echo "Step 5: Generating TVM config.cmake..."
mkdir -p mlc-llm/3rdparty/tvm/build
cat <<EOF > mlc-llm/3rdparty/tvm/config.cmake
set(CMAKE_BUILD_TYPE RelWithDebInfo)
set(HIDE_PRIVATE_SYMBOLS ON)
set(USE_LLVM "llvm-config-15")
set(USE_WEBGPU ON)
set(USE_CUDA OFF)
set(USE_ROCM OFF)
set(USE_METAL OFF)
set(USE_META_SCHEDULE OFF)
set(USE_THREADS ON)
EOF

# Step 6: Build TVM and the MLC runtime using cmake + ninja
echo ""
echo "Step 6: Building TVM runtime..."
cd mlc-llm/3rdparty/tvm/build
cmake .. -G Ninja
ninja -j$(nproc)
cd ../../../../

# Step 7: Compile the model into a WebLLM-compatible dist folder
echo ""
echo "Step 7: Compiling Phi-3-mini model..."
mkdir -p dist
python3 ./mlc-llm/python/mlc_llm/cli.py compile \
  --model "$SCRIPT_DIR/public/models/phi-3-mini-128k-instruct-q4f16_1-MLC" \
  --target webgpu \
  --quantization q4f16_1 \
  --output ./dist/phi-3-mini-128k-instruct-q4f16_1-MLC

# Step 8: Package the runtime into a WebLLM WASM file
echo ""
echo "Step 8: Packaging WASM runtime..."
mkdir -p web-llm/public/models/phi-3-mini-128k-instruct-q4f16_1-MLC
python3 ./mlc-llm/python/mlc_llm/cli.py package \
  --model ./dist/phi-3-mini-128k-instruct-q4f16_1-MLC \
  --output ./web-llm/public/models/phi-3-mini-128k-instruct-q4f16_1-MLC

# Step 9: Verify WASM file was created
echo ""
echo "Step 9: Verifying WASM file..."
if [ -f "web-llm/public/models/phi-3-mini-128k-instruct-q4f16_1-MLC/phi-3-mini-128k-instruct-q4f16_1-MLC-webllm.wasm" ]; then
  echo "✓ WASM file successfully created!"
else
  echo "✗ WASM file not found. Build may have failed."
  exit 1
fi

# Step 10: Copy model files to final location
echo ""
echo "Step 10: Copying model files to final location..."
cp -v web-llm/public/models/phi-3-mini-128k-instruct-q4f16_1-MLC/* \
  "$SCRIPT_DIR/public/models/phi-3-mini-128k-instruct-q4f16_1-MLC/"

# Final verification
echo ""
echo "=========================================="
echo "Build Complete!"
echo "=========================================="
echo ""
echo "Final model folder contents:"
ls -lh "$SCRIPT_DIR/public/models/phi-3-mini-128k-instruct-q4f16_1-MLC/"
echo ""
echo "✓ All files ready for offline WebLLM!"
