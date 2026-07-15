/**
 * Local Question Bank Database
 * 
 * Contains high-quality, pre-defined interview questions and coding problems.
 * Automatically acts as a fallback when OpenAI/Gemini API calls fail or exceed quotas.
 * Categories covered: AI, ML, Full Stack, Data Analyst, DevOps/Cloud, Cybersecurity, Mobile Developer, and Aptitude.
 */

const aiMcqs = [
  {
    questionText: "What is the primary role of the activation function in a neural network?",
    options: ["To compute the loss gradient","To normalize the input features","To introduce non-linearity into the network","To speed up weight updates"],
    correctOptionIndex: 2,
    explanation: "Activation functions introduce non-linearity, allowing neural networks to learn complex decision boundaries.",
    category: "technical"
  },
  {
    questionText: "Which architecture introduced the self-attention mechanism?",
    options: ["Generative Adversarial Network (GAN)","Convolutional Neural Network (CNN)","Recurrent Neural Network (RNN)","Transformer"],
    correctOptionIndex: 3,
    explanation: "The Transformer architecture relies entirely on self-attention mechanisms.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of the 'temperature' parameter in language model decoding?",
    options: ["To control the randomness of token generation","To reduce the maximum token limit","To regularize the model weights","To speed up the training rate"],
    correctOptionIndex: 0,
    explanation: "Temperature scales the logits before the softmax step. Lower values make responses more deterministic.",
    category: "technical"
  },
  {
    questionText: "In reinforcement learning, what does the Bellman equation define?",
    options: ["The transition probability function","The relationship between the value of a state and the values of its successor states","The rate of agent exploration","The policy optimization gradient"],
    correctOptionIndex: 1,
    explanation: "The Bellman equation decomposes the value function into the immediate reward plus the discounted value of the next state.",
    category: "technical"
  },
  {
    questionText: "What does NLP stand for in Artificial Intelligence?",
    options: ["Non-linear Predictive Learning","Neural Logical Programming","Network Layer Protocol","Natural Language Processing"],
    correctOptionIndex: 3,
    explanation: "Natural Language Processing (NLP) is the branch of AI concerned with the interaction between computers and human language.",
    category: "technical"
  },
  {
    questionText: "Which of the following is NOT a classic generative AI model type?",
    options: ["Support Vector Machine (SVM)","Diffusion Model","Generative Adversarial Network (GAN)","Variational Autoencoder (VAE)"],
    correctOptionIndex: 0,
    explanation: "Support Vector Machines (SVMs) are discriminative models used for classification/regression, not generative modeling.",
    category: "technical"
  },
  {
    questionText: "What is the vanishing gradient problem in deep neural networks?",
    options: ["Weights shrink to zero due to excessive regularization","The model completely stops learning after one epoch","Gradients shrink exponentially during backpropagation, preventing early layers from updating weights","Gradients explode to infinity, causing numerical instability"],
    correctOptionIndex: 2,
    explanation: "In deep networks, gradients calculated using the chain rule can shrink exponentially as they propagate backward.",
    category: "technical"
  },
  {
    questionText: "Which optimizer uses both momentum and adaptive learning rates?",
    options: ["RMSProp","Adagrad","Stochastic Gradient Descent (SGD)","Adam"],
    correctOptionIndex: 3,
    explanation: "Adam (Adaptive Moment Estimation) combines the principles of RMSprop (adaptive learning rates) and momentum.",
    category: "technical"
  },
  {
    questionText: "What is transfer learning?",
    options: ["Moving data between database tables dynamically during training","Converting a neural network model into database stored procedures","Using weights of a model pre-trained on a large dataset for a new, related task","Training a model on CPU and running inference on GPU"],
    correctOptionIndex: 2,
    explanation: "Transfer learning involves taking a model pre-trained on a massive source dataset and fine-tuning it on a smaller target dataset.",
    category: "technical"
  },
  {
    questionText: "Which loss function is commonly used for binary classification tasks?",
    options: ["Categorical Cross-Entropy Loss","Binary Cross-Entropy Loss","Mean Squared Error (MSE)","Huber Loss"],
    correctOptionIndex: 1,
    explanation: "Binary Cross-Entropy loss is the standard loss function for measuring classification error when target values are binary.",
    category: "technical"
  },
  {
    questionText: "In deep learning, what does 'dropout' accomplish?",
    options: ["Dropping slow GPUs from a cluster","Ignoring outliers in the training set","Regularization by randomly setting a fraction of input units to zero during training","Reducing the dimensions of input image channels"],
    correctOptionIndex: 2,
    explanation: "Dropout is a regularization technique that prevents co-adaptation of features by randomly dropping out units during training.",
    category: "technical"
  },
  {
    questionText: "What is the key advantage of a Convolutional Layer over a Fully Connected Layer for images?",
    options: ["Ability to process unstructured text datasets directly","Parameter sharing and translation invariance","Guaranteed global minimum convergence","Lower training time on CPUs"],
    correctOptionIndex: 1,
    explanation: "Convolutional layers share weights across spatial locations, significantly reducing parameters and learning translation-invariant features.",
    category: "technical"
  },
  {
    questionText: "Which network component resolves the issue of learning long-term dependencies in standard RNNs?",
    options: ["Multi-Layer Perceptron","Dropout layers","LSTM (Long Short-Term Memory) cells","Max pooling layers"],
    correctOptionIndex: 2,
    explanation: "LSTMs introduce gate mechanisms (input, forget, output gates) that control information flow, preventing gradient issues.",
    category: "technical"
  },
  {
    questionText: "What is supervised learning?",
    options: ["Running unsupervised clustering and checking results","Training a model on labeled data","Training a model with an active human agent reviewing updates","Deploying models to staging servers"],
    correctOptionIndex: 1,
    explanation: "Supervised learning involves training algorithms on inputs paired with their corresponding correct labels.",
    category: "technical"
  },
  {
    questionText: "Which of the following describes tokenization in LLMs?",
    options: ["Compiling neural weights to assembly code","Splitting text into smaller subword units or words","Generating security API keys","Hashing password inputs for storage"],
    correctOptionIndex: 1,
    explanation: "Tokenization is the process of converting raw text into sequences of tokens that the model can ingest.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of RLHF in LLM alignment?",
    options: ["Recurrent Logic Hierarchical Feedback","Reinforcement Learning from Human Feedback to align outputs with human preference","Random Loss Hyperparameter Filtering","Running Local Hosted Frameworks"],
    correctOptionIndex: 1,
    explanation: "RLHF fine-tunes LLMs using reinforcement learning based on rankings and preferences provided by human evaluators.",
    category: "technical"
  },
  {
    questionText: "What is the gradient vanishing solution used in ResNet architectures?",
    options: ["Residual connections (skip connections)","Using Sigmoid activation throughout","Batch normalization only","Reducing network depth to 3 layers"],
    correctOptionIndex: 0,
    explanation: "ResNet uses skip connections to bypass layers, allowing gradients to flow directly through the identity mappings.",
    category: "technical"
  },
  {
    questionText: "Which algorithm is commonly used for clustering unstructured data?",
    options: ["K-Means","Linear Regression","Logistic Regression","Naive Bayes"],
    correctOptionIndex: 0,
    explanation: "K-Means is a popular unsupervised algorithm used to group similar data points into K clusters.",
    category: "technical"
  },
  {
    questionText: "What is standard reinforcement learning?",
    options: ["Learning optimal behavior through agent-environment feedback of actions, states, and rewards","Testing model accuracy using statistical metrics","Training neural nets using heavy compute clusters","Refinement of classifications using labeled datasets"],
    correctOptionIndex: 0,
    explanation: "Reinforcement learning optimizes decision-making policies based on reward signals from action execution.",
    category: "technical"
  },
  {
    questionText: "Which metric is the harmonic mean of precision and recall?",
    options: ["ROC AUC","R-Squared","F1-Score","Accuracy"],
    correctOptionIndex: 2,
    explanation: "The F1-score combines precision and recall into a single metric using their harmonic mean.",
    category: "technical"
  },
  {
    questionText: "What is the definition of AI 'hallucination'?",
    options: ["When the learning rate is set to an imaginary number","When training data becomes corrupted on disk","When the model runs out of system memory during inference","When an LLM generates confident but factually incorrect or nonsensical text"],
    correctOptionIndex: 3,
    explanation: "Hallucination describes outputs from generative models that sound plausible but are incorrect or unsupported by the training data.",
    category: "technical"
  },
  {
    questionText: "What does GAN stand for?",
    options: ["Graphical Associative Node","Gradient Analysis Node","Generative Adversarial Network","General AI Network"],
    correctOptionIndex: 2,
    explanation: "GAN stands for Generative Adversarial Network, which trains a generator and a discriminator in a game-theoretic setup.",
    category: "technical"
  },
  {
    questionText: "Which mechanism allows a transformer to process tokens in parallel?",
    options: ["Positional encoding along with self-attention","Recurrent state loops","Depth-wise separable convolutions","Batch gradient updates"],
    correctOptionIndex: 0,
    explanation: "Positional encodings inject token positions, enabling the model to process all tokens concurrently without sequential recurrences.",
    category: "technical"
  },
  {
    questionText: "What does zero-shot learning mean in AI?",
    options: ["No weights are updated during fine-tuning","The model makes predictions on a task it was not explicitly trained on, without seeing any examples","The input sequence contains zero tokens","The model trains with zero epochs"],
    correctOptionIndex: 1,
    explanation: "Zero-shot learning refers to a model's ability to handle unseen tasks without any target-specific training examples.",
    category: "technical"
  },
  {
    questionText: "Which architecture is best suited for sequence-to-sequence translations?",
    options: ["Max pooling layers","K-Means clusters","Encoder-Decoder architecture","Single layer Perceptron"],
    correctOptionIndex: 2,
    explanation: "Encoder-Decoder models excel at processing variable-length inputs and producing variable-length outputs.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of 'pruning' in neural networks?",
    options: ["Removing weights or neurons that have little to no effect on predictions to compress the model","Deleting outdated datasets from storage","Stopping training early before overfitting occurs","Scaling images down before training"],
    correctOptionIndex: 0,
    explanation: "Pruning reduces model size and inference latency by removing redundant connections or channels with minimal impact on accuracy.",
    category: "technical"
  },
  {
    questionText: "What is an LLM context window?",
    options: ["The maximum number of tokens a model can read and process in a single request","The software GUI wrapper around LLMs","The duration of time an API key remains active","The window showing training loss charts in real time"],
    correctOptionIndex: 0,
    explanation: "The context window defines the prompt and generation size limits that a model can keep in memory during inference.",
    category: "technical"
  },
  {
    questionText: "Which formula represents Bayes' Theorem?",
    options: ["P(A|B) = P(B|A) * P(A) / P(B)","P(A+B) = P(A) * P(B)","P(A|B) = P(A) * P(B)","P(A) = P(B)"],
    correctOptionIndex: 0,
    explanation: "Bayes' Theorem mathematically updates conditional probability in the form P(A|B) = P(B|A)P(A) / P(B).",
    category: "technical"
  },
  {
    questionText: "What is parameter-efficient fine-tuning (PEFT)?",
    options: ["Fine-tuning models on low-power CPU systems","Training with a batch size of 1","Methods like LoRA that fine-tune only a tiny fraction of parameters while keeping base weights frozen","Automatically adjusting the learning rate optimizer settings"],
    correctOptionIndex: 2,
    explanation: "PEFT techniques adapt pre-trained LLMs to downstream tasks by tuning a minute subset of additional parameters, reducing storage requirements.",
    category: "technical"
  },
  {
    questionText: "What does RAG stand for in modern AI systems?",
    options: ["Recurrent Advanced Graph","Retrieval-Augmented Generation","Redundant Algorithmic Gate","Random Analytical Gradient"],
    correctOptionIndex: 1,
    explanation: "Retrieval-Augmented Generation (RAG) fetches documents from external databases and injects them into the prompt to ground LLM generations.",
    category: "technical"
  },
  {
    questionText: "In neural networks, what is a perceptron?",
    options: ["The backup scheduler utility","A single neuron model that computes a weighted sum of inputs and applies a step function","A tool for counting database records","The configuration settings dashboard"],
    correctOptionIndex: 1,
    explanation: "A perceptron is the fundamental building block of early neural networks, calculating a linear combination of inputs and returning binary output.",
    category: "technical"
  },
  {
    questionText: "What is the primary function of softMax activation?",
    options: ["To convert output scores into probabilities summing to 1","To initialize weights randomly","To scale parameters between 0 and 100","To regularize weight coefficients"],
    correctOptionIndex: 0,
    explanation: "Softmax maps raw model outputs (logits) into a probability distribution over multiple target classes.",
    category: "technical"
  },
  {
    questionText: "What is 'Few-Shot prompting'?",
    options: ["Limiting the prompt text length to 10 characters","Training the model for only 2 epochs","Entering the API key multiple times","Providing the model with a few examples of input-output pairs inside the prompt"],
    correctOptionIndex: 3,
    explanation: "Few-shot prompting provides contextual demonstrations of task execution to guide the LLM's response format and behavior.",
    category: "technical"
  },
  {
    questionText: "Which architecture is best suited for processing high-dimensional audio waveforms directly?",
    options: ["Simple Logistic Regressions","1D CNNs or specialized audio Transformers","Standard 2D Max Pooling","K-Means algorithms"],
    correctOptionIndex: 1,
    explanation: "1D convolutions or attention mechanisms are optimized for handling temporal patterns in sequence waveforms like audio.",
    category: "technical"
  },
  {
    questionText: "What does the 'attention' mechanism solve in neural networks?",
    options: ["Reduces dataset volume requirements","Eliminates the need for any optimizer layers","Speeds up loading parameters on server startup","Allows the network to focus on specific parts of the input sequence dynamically"],
    correctOptionIndex: 3,
    explanation: "Attention mechanisms compute weights for input tokens, determining how much focus each token gets when calculating subsequent representations.",
    category: "technical"
  },
  {
    questionText: "What is the role of the loss function in training an AI model?",
    options: ["To back up model parameters","To speed up data ingestion times","To measure the difference between prediction and actual target value","To design model components"],
    correctOptionIndex: 2,
    explanation: "The loss function evaluates prediction error, providing a scalar value that gradients optimize to train weights.",
    category: "technical"
  },
  {
    questionText: "What does CNN stand for?",
    options: ["Computer Network Node","Centralised Neural Net","Convolutional Neural Network","Connection Node Network"],
    correctOptionIndex: 2,
    explanation: "CNN stands for Convolutional Neural Network, designed for spatial image classifications.",
    category: "technical"
  },
  {
    questionText: "Which activation function output ranges between -1 and 1?",
    options: ["Hyperbolic Tangent (tanh)","Sigmoid","Step function","ReLU"],
    correctOptionIndex: 0,
    explanation: "The tanh function maps input values to outputs in the range (-1, 1).",
    category: "technical"
  },
  {
    questionText: "What is reinforcement learning policy?",
    options: ["A mapping from environmental states to actions the agent should select","The server load balancing configurations","The billing guidelines document for cloud services","The dataset schema mapping rules"],
    correctOptionIndex: 0,
    explanation: "A policy defines the agent's behavior strategy, dictating actions given present state observations.",
    category: "technical"
  },
  {
    questionText: "What is overfitting?",
    options: ["A model runs too slow on single CPU systems","Training data is larger than disk capacity","A model performs well on training data but fails to generalize to test data","Gradients explode during backpropagation steps"],
    correctOptionIndex: 2,
    explanation: "Overfitting happens when a model learns noise in the training set instead of the underlying data distribution.",
    category: "technical"
  },
  {
    questionText: "Which technique scales parameters back to stable ranges between network layers?",
    options: ["Batch Normalization","Dropout","Early stopping","Random Init"],
    correctOptionIndex: 0,
    explanation: "Batch normalization normalizes layer activations across mini-batches, accelerating training and stabilizing gradients.",
    category: "technical"
  },
  {
    questionText: "What is synthetic data in AI?",
    options: ["Temporary configuration variables","Data generated artificially by algorithms rather than collected from real events","Data corrupted during network transfer","Model parameters stored as text strings"],
    correctOptionIndex: 1,
    explanation: "Synthetic data is artificial dataset generation matching target statistical characteristics for training models.",
    category: "technical"
  },
  {
    questionText: "Which architecture is primary for vision tasks?",
    options: ["Vision Transformer (ViT) or CNN","Bayesian classifiers","LSTM networks","Basic linear units"],
    correctOptionIndex: 0,
    explanation: "Vision Transformers (ViT) apply self-attention blocks directly to image patches, competing with CNNs.",
    category: "technical"
  },
  {
    questionText: "What is cross-entropy loss measuring?",
    options: ["Discrepancy between two probability distributions","Matrix determinant values","Gradient descent speed boundaries","Mean squared distance of coordinate paths"],
    correctOptionIndex: 0,
    explanation: "Cross-entropy computes prediction divergence from true target labels formulated as probability sets.",
    category: "technical"
  },
  {
    questionText: "Which framework is developed by Google for machine learning tasks?",
    options: ["TensorFlow","scikit-learn","PyTorch","MXNet"],
    correctOptionIndex: 0,
    explanation: "TensorFlow was created and open-sourced by Google Brain, whereas PyTorch was developed by Meta (Facebook).",
    category: "technical"
  },
  {
    questionText: "What is model quantization?",
    options: ["Running training steps in parallel clusters","Increasing parameter count of deep layers","Converting weights to lower-precision formats like float16 or int8 to save memory","Dividing datasets into exactly 4 equal parts"],
    correctOptionIndex: 2,
    explanation: "Quantization converts model variables to lower precision representations, speeding up inference and reducing weight sizes.",
    category: "technical"
  },
  {
    questionText: "Which vector index type optimizes similarity search for vector embeddings?",
    options: ["Hash-map lookup table","Primary auto-increment","B-Tree index","HNSW (Hierarchical Navigable Small World)"],
    correctOptionIndex: 3,
    explanation: "HNSW is a graph-based indexing algorithm that enables fast approximate nearest neighbor (ANN) searches in vector spaces.",
    category: "technical"
  },
  {
    questionText: "What is linear regression primarily used for?",
    options: ["Predicting a continuous target value from input variables","Classifying binary categorical outputs","Clustering unsupervised nodes","Routing api network request packets"],
    correctOptionIndex: 0,
    explanation: "Linear regression fits linear trends to predict continuous outputs based on features.",
    category: "technical"
  },
  {
    questionText: "What does the bias term in neural networks adjust?",
    options: ["The output offset, allowing activation boundaries to shift","The rate of regularized losses","The data collection source weight distributions","The number of hidden units in a layer"],
    correctOptionIndex: 0,
    explanation: "The bias parameter offsets activation curves, letting neurons activate even when input signals are zero.",
    category: "technical"
  },
  {
    questionText: "What is backpropagation?",
    options: ["Sending verification emails to candidate accounts","Restoring database values from backup files","Routing API endpoints from client to router","Calculating output gradients and updating weights backward using the chain rule"],
    correctOptionIndex: 3,
    explanation: "Backpropagation propagates loss gradients backward through the network to update parameters using gradient descent.",
    category: "technical"
  },
];


const mlMcqs = [
  {
    questionText: "What does 'bias' represent in machine learning models?",
    options: ["The variance of model predictions across datasets","The learning rate step size adjustment","Assumptions made by the model to simplify learning the target function","The overall size of parameters in memory"],
    correctOptionIndex: 2,
    explanation: "Bias is the error from erroneous assumptions in the model. High bias can cause underfitting.",
    category: "technical"
  },
  {
    questionText: "What is the tradeoff between bias and variance?",
    options: ["Increasing complexity decreases bias but increases variance","Increasing complexity increases bias and variance","Decreasing complexity decreases variance and bias","There is no relation between bias and variance"],
    correctOptionIndex: 0,
    explanation: "The bias-variance tradeoff explains that simple models have high bias and low variance, while complex models have low bias and high variance.",
    category: "technical"
  },
  {
    questionText: "Which validation technique splits data into K equal partitions?",
    options: ["Stratified sampling","K-Fold Cross-Validation","Random Split validation","Leave-One-Out validation"],
    correctOptionIndex: 1,
    explanation: "K-Fold splits the dataset into K segments, training on K-1 and testing on the remaining partition recursively.",
    category: "technical"
  },
  {
    questionText: "What is L2 regularization also known as?",
    options: ["Ridge regression","Linear spline","Elastic Net","Lasso regression"],
    correctOptionIndex: 0,
    explanation: "L2 regularization adds a penalty equal to the sum of the squared weights, which is the core of Ridge Regression.",
    category: "technical"
  },
  {
    questionText: "What is L1 regularization also known as?",
    options: ["Huber penalty","Lasso regression","Ridge regression","Elastic Net"],
    correctOptionIndex: 1,
    explanation: "L1 regularization adds a penalty equal to the sum of absolute values of weights, encouraging feature sparsity (Lasso).",
    category: "technical"
  },
  {
    questionText: "Which metric is best suited for evaluating class-imbalanced fraud detection datasets?",
    options: ["Precision-Recall AUC / F1-Score","R-Squared","Overall Accuracy","Mean Absolute Error"],
    correctOptionIndex: 0,
    explanation: "Accuracy is highly misleading for imbalanced sets. Precision-recall metrics highlight performance on the minority class.",
    category: "technical"
  },
  {
    questionText: "What does ROC curve stand for?",
    options: ["Receiver Operating Characteristic","Rate of Convergence","Ratio of Classification","Relative Optimization Curve"],
    correctOptionIndex: 0,
    explanation: "ROC stands for Receiver Operating Characteristic, plotting True Positive Rate vs False Positive Rate at various thresholds.",
    category: "technical"
  },
  {
    questionText: "What does SVM seek to maximize in data classification?",
    options: ["The number of features generated","The margin between classes","The total classification error","The learning rate decay speed"],
    correctOptionIndex: 1,
    explanation: "Support Vector Machines (SVM) classify data by finding the hyperplane that maximizes the margin between different classes.",
    category: "technical"
  },
  {
    questionText: "Which algorithm uses an ensemble of multiple decision trees trained with bootstrap aggregating?",
    options: ["Logistic Regression","Simple Perceptron","K-Means","Random Forest"],
    correctOptionIndex: 3,
    explanation: "Random Forest is an ensemble classifier that aggregates predictions from multiple decision trees built via bagging.",
    category: "technical"
  },
  {
    questionText: "What is the principal utility of PCA?",
    options: ["Dimensionality reduction while preserving variance","Supervised classification of categorical labels","Optimizing model weights backward","Parsing raw text files into database rows"],
    correctOptionIndex: 0,
    explanation: "Principal Component Analysis (PCA) performs orthogonal projections to compress datasets into fewer dimensions.",
    category: "technical"
  },
  {
    questionText: "What does a Decision Tree split on at each node?",
    options: ["The feature that maximizes information gain or minimizes Gini impurity","The minimum variance of training weights","The first alphabetically sorted column","A random value selected by the user"],
    correctOptionIndex: 0,
    explanation: "Decision trees calculate splits using impurity metrics like Gini or entropy to yield the most homogeneous branches.",
    category: "technical"
  },
  {
    questionText: "What does Naive Bayes assume about features?",
    options: ["Linear correlation between all features","That features have no statistical variance","Standard normal distribution of features","Conditional independence given the class label"],
    correctOptionIndex: 3,
    explanation: "Naive Bayes assumes all features are conditionally independent of each other given the class label.",
    category: "technical"
  },
  {
    questionText: "What is Gradient Boosting?",
    options: ["An optimization function replacing gradient descent","Normalizing training matrices using scaling factors","An ensemble method that trains trees sequentially to predict residual errors of previous trees","A mechanism to speed up weight backpropagation"],
    correctOptionIndex: 2,
    explanation: "Gradient Boosting builds models sequentially, fitting new estimators to the gradient residuals of the combined ensemble.",
    category: "technical"
  },
  {
    questionText: "What is the difference between classification and regression?",
    options: ["Regression is only for neural networks","Classification does not use loss functions","Classification is unsupervised; regression is supervised","Classification predicts category labels; regression predicts continuous numbers"],
    correctOptionIndex: 3,
    explanation: "Classification assigns discrete class labels, whereas regression models map inputs to real-valued scalar predictions.",
    category: "technical"
  },
  {
    questionText: "Which parameter controls the size of updates in gradient descent?",
    options: ["Epoch limit","Learning rate","Activation threshold","Batch normalization coefficient"],
    correctOptionIndex: 1,
    explanation: "The learning rate scales gradient step sizes, balancing convergence speed against risk of optimization instability.",
    category: "technical"
  },
  {
    questionText: "What is the 'curse of dimensionality'?",
    options: ["Training datasets become too large for disk storage","Gradients vanish in networks containing many hidden layers","As dimensions increase, data points become extremely sparse, reducing algorithmic efficiency","Deep neural networks crash due to excessive output categories"],
    correctOptionIndex: 2,
    explanation: "In high-dimensional spaces, volume grows exponentially, causing sample points to appear isolated and complicating distance calculations.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of Grid Search?",
    options: ["Searching for databases online","Representing model parameters in grid interfaces","Exhaustive search over a specified parameter grid to optimize hyperparameters","Scaling image pixels dynamically"],
    correctOptionIndex: 2,
    explanation: "Grid search checks every combination of specified hyperparameters to find the set yielding the highest score.",
    category: "technical"
  },
  {
    questionText: "Which method prevents overfitting by stopping training when validation loss stops improving?",
    options: ["Gradient clipping","Dropout","Early Stopping","Batch normalization"],
    correctOptionIndex: 2,
    explanation: "Early stopping monitors validation metrics and halts optimization when generalization performance plateaus or degrades.",
    category: "technical"
  },
  {
    questionText: "Which distance metric is standard for K-Means clustering?",
    options: ["Hamming Distance","Manhattan Distance","Cosine Similarity","Euclidean Distance"],
    correctOptionIndex: 3,
    explanation: "Standard K-Means updates centroids by minimizing the sum of squared Euclidean distances of points in the cluster.",
    category: "technical"
  },
  {
    questionText: "What does the p-value represent in hypothesis testing?",
    options: ["The ratio of precision to recall metric values","Probability of obtaining test results at least as extreme as observed, assuming null hypothesis is true","The probability that the model is 100% correct","The classification confidence score bounds"],
    correctOptionIndex: 1,
    explanation: "A low p-value (typically <= 0.05) indicates strong evidence against the null hypothesis, leading to its rejection.",
    category: "technical"
  },
  {
    questionText: "What is bootstrap sampling?",
    options: ["Updating code dependencies on server boot","Sampling data points randomly with replacement","Pruning weights below a certain threshold","Resetting database configurations dynamically"],
    correctOptionIndex: 1,
    explanation: "Bootstrapping samples data points from a set randomly, allowing the same point to be selected multiple times (with replacement).",
    category: "technical"
  },
  {
    questionText: "Which distribution models the number of trials until the first success?",
    options: ["Gaussian Distribution","Geometric Distribution","Poisson Distribution","Binomial Distribution"],
    correctOptionIndex: 1,
    explanation: "The geometric distribution models independent Bernoulli trials until the first successful outcome occurs.",
    category: "technical"
  },
  {
    questionText: "What is multi-collinearity?",
    options: ["When output labels contain more than 10 classes","When independent variables in a regression model are highly correlated with each other","When database columns share matching index names","When multiple models are deployed in a single staging pipeline"],
    correctOptionIndex: 1,
    explanation: "Multi-collinearity undermines statistical significance calculations of variables by inflating coefficients' standard errors.",
    category: "technical"
  },
  {
    questionText: "What is Elastic Net regularization?",
    options: ["A neural network architecture developed for elastic cloud systems","An optimization strategy targeting high-variance models","A hybrid regularization combining both L1 (Lasso) and L2 (Ridge) penalties","A method for normalization of categorical labels"],
    correctOptionIndex: 2,
    explanation: "Elastic Net linearly combines L1 and L2 penalties, balancing feature selection (Lasso) and coefficient shrinking (Ridge).",
    category: "technical"
  },
  {
    questionText: "Which scaling method normalizes features to have 0 mean and 1 standard deviation?",
    options: ["Standardization (Z-score normalization)","Min-Max scaling","Max-Abs scaling","Robust scaling"],
    correctOptionIndex: 0,
    explanation: "Standardization subtracts the mean and divides by standard deviation, rendering variables normally distributed around zero.",
    category: "technical"
  },
  {
    questionText: "What is a confusion matrix?",
    options: ["A database table storing system error stacks","A visual grid mapping code classes to dependencies","An encrypted configuration token payload","A table showing actual vs predicted classifications to analyze model performance"],
    correctOptionIndex: 3,
    explanation: "A confusion matrix reports count details for True Positives, False Positives, True Negatives, and False Negatives.",
    category: "technical"
  },
  {
    questionText: "Which learning paradigm adjusts weights based on rewards and punishments?",
    options: ["Unsupervised Clustering","Supervised Learning","Reinforcement Learning","Semi-supervised labeling"],
    correctOptionIndex: 2,
    explanation: "Reinforcement learning is structured around agents exploring environments and receiving feedback via reward/penalty signals.",
    category: "technical"
  },
  {
    questionText: "What is the definition of standard deviation?",
    options: ["The total count of outliers in a distribution","A measure of the amount of variation or dispersion in a set of values","The difference between maximum and minimum values","The average value of a numeric dataset"],
    correctOptionIndex: 1,
    explanation: "Standard deviation quantifies how much individual data points spread out from the arithmetic mean.",
    category: "technical"
  },
  {
    questionText: "What does Naive Bayes classifier compute?",
    options: ["The squared residual regressions","The posterior probability of a class given the input features","The gradient step directions","The spatial distances of clusters"],
    correctOptionIndex: 1,
    explanation: "Naive Bayes calculates class probabilities using Bayes' Theorem under the assumption of feature independence.",
    category: "technical"
  },
  {
    questionText: "What is data imputation?",
    options: ["Normalizing text strings into capital formats","Deleting duplicate records from indexes","Exporting raw records into spreadsheets","Replacing missing values in a dataset with estimated or statistical values"],
    correctOptionIndex: 3,
    explanation: "Imputation replaces missing values with statistics or model estimates to keep datasets complete.",
    category: "technical"
  },
  {
    questionText: "What is target leakage?",
    options: ["When classification values bleed across output columns","When the model outputs predictions to unauthenticated clients","When database connection strings are exposed in client logs","When training data contains information about the target label that won't be available during inference"],
    correctOptionIndex: 3,
    explanation: "Target leakage occurs when models learn from features containing signals of the target value not accessible during actual production deployments.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of one-hot encoding?",
    options: ["Converting categorical variables into binary vector columns","Converting decimal numbers into integers","Encrypting passwords using hash salts","Compressing images to save memory"],
    correctOptionIndex: 0,
    explanation: "One-hot encoding represents categorical labels as binary vectors, allowing mathematical algorithms to process qualitative features.",
    category: "technical"
  },
  {
    questionText: "Which algorithm is highly sensitive to outliers?",
    options: ["Support Vector Machines","Random Forest","Linear Regression / K-Means","Naive Bayes"],
    correctOptionIndex: 2,
    explanation: "Linear regression and K-Means are significantly impacted by outlier extremes due to distance/squared error terms.",
    category: "technical"
  },
  {
    questionText: "What does the bias-variance decomposition split?",
    options: ["Variables into categorical and numeric structures","Gradients into batch updates and learning rate weights","Model generalization error into bias error, variance error, and irreducible noise","Training data into 3 distinct splits"],
    correctOptionIndex: 2,
    explanation: "Decomposition shows that total expected test error is composed of bias square, variance, and irreducible error.",
    category: "technical"
  },
  {
    questionText: "What is underfitting?",
    options: ["Model weights exceed memory thresholds during updates","A model runs too fast on server deployment","The dataset size is too small for training","A model is too simple to capture the underlying structure of the data"],
    correctOptionIndex: 3,
    explanation: "Underfitting happens when model complexity is insufficient, resulting in poor accuracy on both training and test data.",
    category: "technical"
  },
  {
    questionText: "Which ensemble technique builds trees in parallel and averages their results?",
    options: ["Bagging (e.g. Random Forest)","Stacking","Cascading","Boosting (e.g. XGBoost)"],
    correctOptionIndex: 0,
    explanation: "Bagging trains independent estimators in parallel and averages predictions to reduce model variance.",
    category: "technical"
  },
  {
    questionText: "What is an epoch in training?",
    options: ["The date when the training process completed","The duration of one training step iteration","One complete pass of the entire training dataset through the model","A metric evaluating overall validation loss"],
    correctOptionIndex: 2,
    explanation: "An epoch means the model has processed the training set's entire sample sequence exactly once.",
    category: "technical"
  },
  {
    questionText: "What is the standard activation function for classification output layers?",
    options: ["ReLU","tanh","Sigmoid (binary) or Softmax (multiclass)","Linear"],
    correctOptionIndex: 2,
    explanation: "Sigmoid maps binary scores to (0,1), while Softmax outputs multi-class probability distributions summing to 1.",
    category: "technical"
  },
  {
    questionText: "What is a hyperparameter?",
    options: ["A weight variable updated during backpropagation","A database index optimization config","A measurement of training speed metrics","A configuration setting set before training that is not learned by the model"],
    correctOptionIndex: 3,
    explanation: "Hyperparameters guide model training and are fixed prior to optimization.",
    category: "technical"
  },
  {
    questionText: "Which loss is robust against outliers?",
    options: ["Mean Absolute Error (MAE) or Huber Loss","Mean Squared Error (MSE)","Categorical Cross Entropy","Log Loss"],
    correctOptionIndex: 0,
    explanation: "MAE penalizes absolute offsets linearly, making it less sensitive to extreme outliers than the quadratic penalty of MSE.",
    category: "technical"
  },
  {
    questionText: "What does PCA stand for?",
    options: ["Predictive Correlation Analysis","Principal Component Analysis","Probability Clustering Approximation","Parameter Classification Algorithm"],
    correctOptionIndex: 1,
    explanation: "PCA stands for Principal Component Analysis, an unsupervised data compression technique.",
    category: "technical"
  },
  {
    questionText: "What does the term 'kernel trick' refer to in SVMs?",
    options: ["A database index querying optimization strategy","A method for random parameter init","Adjusting learning rates using exponential decay","Computing inner products in high-dimensional feature spaces without explicitly mapping data points there"],
    correctOptionIndex: 3,
    explanation: "The kernel trick maps inputs into higher dimensions where data is linearly separable, saving substantial computational effort.",
    category: "technical"
  },
  {
    questionText: "What does A/B testing compare?",
    options: ["The speeds of CPU vs GPU deployments","Accuracy scores of two neural network depths","Two versions of a variable to see which performs better based on statistical metrics","The size of database tables"],
    correctOptionIndex: 2,
    explanation: "A/B testing runs randomized experiments comparing control group A to variant group B.",
    category: "technical"
  },
  {
    questionText: "What is semi-supervised learning?",
    options: ["Running test validations on alternative server clusters","Training a model with manual database script updates","Training a model on a small amount of labeled data and a large amount of unlabeled data","Alternating epochs between supervised and unsupervised sets"],
    correctOptionIndex: 2,
    explanation: "Semi-supervised learning utilizes both labeled and unlabeled inputs, leveraging the volume of unlabeled data.",
    category: "technical"
  },
  {
    questionText: "What is the primary function of learning rate decay?",
    options: ["Allowing training steps to exit early","Increasing weights to prevent vanishing gradients","Reducing step size gradually during training to converge to a stable local minimum","Pruning small weight parameters dynamically"],
    correctOptionIndex: 2,
    explanation: "Learning rate schedules shrink updates as epochs progress, helping the optimizer settle into minima without overshooting.",
    category: "technical"
  },
  {
    questionText: "What is an outlier?",
    options: ["A server node disconnected from the cluster","A variable whose value is constantly null","A validation sample stored outside the main database","A data point that differs significantly from other observations in the dataset"],
    correctOptionIndex: 3,
    explanation: "Outliers are extreme observations that deviate from normal data trends and distributions.",
    category: "technical"
  },
  {
    questionText: "Which algorithm evaluates neighbors to classify query points?",
    options: ["Random Forest","K-Means","Naive Bayes","K-Nearest Neighbors (KNN)"],
    correctOptionIndex: 3,
    explanation: "KNN classifies test samples based on majority labels of nearest surrounding coordinate points.",
    category: "technical"
  },
  {
    questionText: "What does MSE stand for?",
    options: ["Median Standard Error","Mean Squared Error","Metric Statistics Evaluation","Model Selection Estimator"],
    correctOptionIndex: 1,
    explanation: "MSE is Mean Squared Error, calculating the average squared distance of model predictions from targets.",
    category: "technical"
  },
  {
    questionText: "What is validation data used for?",
    options: ["Attaching security token tags to API headers","Formatting training inputs before database storage","Testing the final model once on deployment","Tuning hyperparameters and selecting the best model configuration during training"],
    correctOptionIndex: 3,
    explanation: "Validation datasets provide intermediate feedback to adjust hyperparameter configurations.",
    category: "technical"
  },
  {
    questionText: "Which theorem guarantees standard normal distribution shape for sample means as size grows?",
    options: ["Bayes' Theorem","Pythagorean Theorem","Central Limit Theorem","Central Convergence Theorem"],
    correctOptionIndex: 2,
    explanation: "The Central Limit Theorem states that distribution means approximate normal shapes for large sample pools.",
    category: "technical"
  },
];


const fullStackMcqs = [
  {
    questionText: "What is the purpose of React hooks?",
    options: ["To let functional components use state and lifecycle features","To schedule server deployments","To connect React to database clusters directly","To style components using vanilla CSS"],
    correctOptionIndex: 0,
    explanation: "Hooks allow state and side effects management inside functional React components without writing class definitions.",
    category: "technical"
  },
  {
    questionText: "Which React hook is used to perform side effects?",
    options: ["useState","useEffect","useRef","useMemo"],
    correctOptionIndex: 1,
    explanation: "useEffect manages asynchronous tasks, subscription hooks, and DOM mutations in React.",
    category: "technical"
  },
  {
    questionText: "What does DOM stand for?",
    options: ["Distributed Object Matrix","Direct Object Mapping","Database Operation Manager","Document Object Model"],
    correctOptionIndex: 3,
    explanation: "DOM stands for Document Object Model, representing HTML pages as objects.",
    category: "technical"
  },
  {
    questionText: "What is the difference between SQL and NoSQL databases?",
    options: ["SQL can only run on single servers","SQL is relational and schema-based; NoSQL is non-relational and schema-flexible","SQL is faster for unstructured files","NoSQL does not support primary indexes"],
    correctOptionIndex: 1,
    explanation: "SQL uses tables and schemas. NoSQL offers key-value, document, graph, or column stores.",
    category: "technical"
  },
  {
    questionText: "Which HTTP status code represents a successful resource creation?",
    options: ["302 Found","204 No Content","200 OK","201 Created"],
    correctOptionIndex: 3,
    explanation: "HTTP 201 indicates a request succeeded and resulted in creation of one or more new resources.",
    category: "technical"
  },
  {
    questionText: "What does CORS stand for in web development?",
    options: ["Centralized Object Routing System","Cross-Origin Resource Sharing","Client Origin Redirect Service","Common Object Registry System"],
    correctOptionIndex: 1,
    explanation: "CORS is Cross-Origin Resource Sharing, a browser mechanism allowing page scripts to request resources from external domains.",
    category: "technical"
  },
  {
    questionText: "What is a closure in JavaScript?",
    options: ["A function that retains access to its lexical scope even when executed outside that scope","A security block preventing unauthorized routing","The process of closing database connections","A CSS styling properties list"],
    correctOptionIndex: 0,
    explanation: "Closures pair functions with references to their outer variables, preserving scopes across execution boundaries.",
    category: "technical"
  },
  {
    questionText: "Which JavaScript hook executes code asynchronously after microtasks?",
    options: ["Style computations","Server parsing threads","Direct linear calculations","Event Loop queue callbacks"],
    correctOptionIndex: 3,
    explanation: "The Javascript event loop processes asynchronous tasks after current code stacks complete.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of database indexes?",
    options: ["To encrypt column values","To back up database tables","To speed up data retrieval operations at the cost of slower writes and storage","To categorize tables by size"],
    correctOptionIndex: 2,
    explanation: "Indexes speed up SELECT queries by creating lookup tables, though they add write overhead.",
    category: "technical"
  },
  {
    questionText: "What does JWT stand for?",
    options: ["JavaScript Web Technology","Join Wave Transfer","JSON Web Token","Junction Web Token"],
    correctOptionIndex: 2,
    explanation: "JWT stands for JSON Web Token, which securely transmits claims as compact JSON payloads.",
    category: "technical"
  },
  {
    questionText: "Which tool acts as an in-memory cache to speed up database queries?",
    options: ["Docker","PostgreSQL","Redis","MongoDB"],
    correctOptionIndex: 2,
    explanation: "Redis is an in-memory key-value database commonly used to cache query data.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of Docker?",
    options: ["To store high-volume unstructured files","To coordinate front-end styles","To compile JS code into binaries","To package applications and dependencies into isolated containers"],
    correctOptionIndex: 3,
    explanation: "Docker containerizes code, ensuring consistent execution across systems.",
    category: "technical"
  },
  {
    questionText: "What is a Promise in JavaScript?",
    options: ["A validation checker for API keys","A guarantee that an API is secure","An object representing eventual completion or failure of an asynchronous operation","A database transaction config block"],
    correctOptionIndex: 2,
    explanation: "Promises manage asynchronous states cleanly, avoiding nested callback chains.",
    category: "technical"
  },
  {
    questionText: "Which React hook returns a memoized value, preventing redundant recalculations?",
    options: ["useMemo","useEffect","useCallback","useRef"],
    correctOptionIndex: 0,
    explanation: "useMemo caches computational outputs, recalculating them only when dependencies change.",
    category: "technical"
  },
  {
    questionText: "What is the key difference between GET and POST HTTP requests?",
    options: ["GET requests modify database state; POST requests only query","GET requests are encrypted; POST requests are not","GET requests parameters in URL; POST requests send data in the body","POST requests cannot return responses"],
    correctOptionIndex: 2,
    explanation: "GET retrieves resources and appends arguments to the URL query string. POST transmits payload parameters in the request body.",
    category: "technical"
  },
  {
    questionText: "What is Cross-Site Scripting (XSS)?",
    options: ["Exceeding rate limits across domain paths","A CSS alignment layout model error","A security vulnerability where attackers inject malicious scripts into trusted websites","When a script calls routes of another domain"],
    correctOptionIndex: 2,
    explanation: "XSS bugs happen when applications output unescaped user inputs directly to pages, executing target codes in clients' browsers.",
    category: "technical"
  },
  {
    questionText: "Which SQL command deletes table records without removing the table structure?",
    options: ["TRUNCATE","DROP TABLE","DELETE DATABASE","REMOVE"],
    correctOptionIndex: 0,
    explanation: "TRUNCATE removes all rows quickly, keeping columns, constraints, and indexes intact.",
    category: "technical"
  },
  {
    questionText: "What is the virtual DOM in React?",
    options: ["A backend server emulation layer","A layout design tool","An in-memory lightweight representation of the real DOM used for performance reconciliation","An encryption keys database"],
    correctOptionIndex: 2,
    explanation: "React updates an in-memory virtual DOM first, diffs changes against the real DOM, and updates only modified elements.",
    category: "technical"
  },
  {
    questionText: "Which tool is commonly used to bundle JavaScript files for production?",
    options: ["npm","Nodemon","Webpack / Vite","Git"],
    correctOptionIndex: 2,
    explanation: "Webpack, Vite, or Rollup compile modules and static assets into optimized assets for browser loading.",
    category: "technical"
  },
  {
    questionText: "What is database normalization?",
    options: ["Resetting index sequences to zero","Structuring relational databases to minimize redundancy and dependency anomalies","A tool to convert values to standard normal distribution formats","Synchronizing configurations across server instances"],
    correctOptionIndex: 1,
    explanation: "Normalization splits tables to store facts in singular locations, minimizing insert/update/delete data inconsistencies.",
    category: "technical"
  },
  {
    questionText: "Which CSS property enables responsive grid layouts?",
    options: ["position: absolute","float: left","display: inline-block","display: grid"],
    correctOptionIndex: 3,
    explanation: "The display: grid styling enables highly responsive grid-based container systems.",
    category: "technical"
  },
  {
    questionText: "What is Node.js?",
    options: ["A relational database program","A code hosting server platform","A runtime environment allowing JavaScript execution on the server","A styling library"],
    correctOptionIndex: 2,
    explanation: "Node.js compiles and runs JavaScript on servers using Google Chrome's V8 engine.",
    category: "technical"
  },
  {
    questionText: "Which mechanism maintains persistent bi-directional communication channels between client and server?",
    options: ["WebSockets","HTTP Redirects","REST APIs","CORS requests"],
    correctOptionIndex: 0,
    explanation: "WebSockets sustain active TCP sessions, facilitating instant, real-time message exchange.",
    category: "technical"
  },
  {
    questionText: "What does CSRF stand for in web security?",
    options: ["Client-Side Routing Framework","Common System Registry Format","Cross-Site Request Forgery","Config Service Routing File"],
    correctOptionIndex: 2,
    explanation: "CSRF exploits user sessions, submitting unauthorized requests from external malicious sites using active browser cookies.",
    category: "technical"
  },
  {
    questionText: "In JavaScript, what does 'use strict' accomplish?",
    options: ["Encrypts execution logs","Enforces stricter parsing and error handling, preventing quiet syntax errors","Speeds up loading libraries","Bypasses variable scoping rules"],
    correctOptionIndex: 1,
    explanation: "Strict mode prevents accidental global variable creations, blocks bad practices, and throws errors for unsafe syntax.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of the 'git merge' command?",
    options: ["To push code to remote repositories","To clone project folders locally","To integrate changes from one branch into another","To compile source code into executable files"],
    correctOptionIndex: 2,
    explanation: "Git merge joins separate branch histories, combining independent histories into a target branch.",
    category: "technical"
  },
  {
    questionText: "Which HTTP header is standard for specifying return payload formats?",
    options: ["Authorization","Host","User-Agent","Content-Type"],
    correctOptionIndex: 3,
    explanation: "The Content-Type header informs clients of returned resource types (e.g. application/json).",
    category: "technical"
  },
  {
    questionText: "What does GraphQL solve compared to traditional REST?",
    options: ["Encrypts requests automatically","Ensures faster network packet delivery times","Eliminates database storage limits","Allows clients to query exactly the fields they need, avoiding over-fetching"],
    correctOptionIndex: 3,
    explanation: "GraphQL uses a single endpoint to return custom-queried payloads matching client requests.",
    category: "technical"
  },
  {
    questionText: "What is a primary key?",
    options: ["An admin authentication token","A database column that uniquely identifies each row in a table","An encryption key for passwords","A CSS routing tag ID"],
    correctOptionIndex: 1,
    explanation: "Primary keys enforce uniqueness constraints on database rows, ensuring they are searchable.",
    category: "technical"
  },
  {
    questionText: "Which CSS rule applies styling rules targeting specific screen widths?",
    options: ["@media","@supports","@keyframes","@import"],
    correctOptionIndex: 0,
    explanation: "@media rules (media queries) enable responsive stylesheet designs matching target screen resolutions.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of package.json?",
    options: ["Draws visual layout graphics","Stores user password variables","Configures database index parameters","Lists project dependencies, metadata, and scripts in Node.js applications"],
    correctOptionIndex: 3,
    explanation: "package.json defines dependencies, configurations, and build tasks for Node.js modules.",
    category: "technical"
  },
  {
    questionText: "What does MVC stand for in software patterns?",
    options: ["Main-Variable-Collection","Matrix-Visual-Chart","Metadata-Vector-Component","Model-View-Controller"],
    correctOptionIndex: 3,
    explanation: "Model-View-Controller decouples application logic (Model), UI (View), and input handling (Controller).",
    category: "technical"
  },
  {
    questionText: "Which React hook returns a reference object whose value persists across renders without triggering a re-render?",
    options: ["useRef","useContext","useState","useReducer"],
    correctOptionIndex: 0,
    explanation: "useRef stores mutable values in a `.current` property that do not trigger component updates when mutated.",
    category: "technical"
  },
  {
    questionText: "Which JavaScript function schedules code execution after a specified millisecond delay?",
    options: ["process.nextTick","setInterval","requestAnimationFrame","setTimeout"],
    correctOptionIndex: 3,
    explanation: "setTimeout executes a callback after a specified delay.",
    category: "technical"
  },
  {
    questionText: "What is database sharding?",
    options: ["Horizontal partitioning of database records across multiple server instances","Adding indexes to tables","Deleting unused database rows","Encrypting database backups"],
    correctOptionIndex: 0,
    explanation: "Sharding distributes database segments across nodes to scale load capacity horizontally.",
    category: "technical"
  },
  {
    questionText: "Which HTTP code represents 'Unauthorized' access?",
    options: ["404 Not Found","403 Forbidden","401 Unauthorized","400 Bad Request"],
    correctOptionIndex: 2,
    explanation: "HTTP 401 signifies that verification credentials are missing or invalid.",
    category: "technical"
  },
  {
    questionText: "What is serverless computing?",
    options: ["Deploying database architectures onto desktop systems","Running code without any server hardware","Caching files locally in browsers","Cloud execution model where servers are managed dynamically by the cloud provider"],
    correctOptionIndex: 3,
    explanation: "Serverless executes code snippets on demand, charging only for active compute time.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of Git rebase?",
    options: ["To initialize blank repositories","To delete local file changes","To apply commits from one branch on top of another branch to keep linear histories","To push code to staging branches"],
    correctOptionIndex: 2,
    explanation: "Rebase rewrites commits onto a new base branch, streamlining git histories.",
    category: "technical"
  },
  {
    questionText: "Which JavaScript array method filters values returning those that pass a test?",
    options: ["reduce()","find()","map()","filter()"],
    correctOptionIndex: 3,
    explanation: "filter() returns a new array with elements that satisfy a provided test function.",
    category: "technical"
  },
  {
    questionText: "What does HTML stand for?",
    options: ["HyperText Markup Language","Hyperlink Traditional Markup","Hosting Target Markup Language","HighText Matrix Language"],
    correctOptionIndex: 0,
    explanation: "HTML is HyperText Markup Language, the standard formatting tool for structuring web pages.",
    category: "technical"
  },
  {
    questionText: "Which styling approach applies inline styling to JSX elements in React?",
    options: ["style='color:red'","className='red'","style={{ color: 'red' }}","class='red-color'"],
    correctOptionIndex: 2,
    explanation: "JSX styles are defined as Javascript objects: style={{ color: 'red' }}.",
    category: "technical"
  },
  {
    questionText: "What is the difference between let and var in JavaScript?",
    options: ["let is only for numeric variables","let is block-scoped; var is function-scoped","var variables cannot be declared globally","let variables cannot be mutated"],
    correctOptionIndex: 1,
    explanation: "let variables respect block scoping and prevent hoisting issues associated with var.",
    category: "technical"
  },
  {
    questionText: "Which SQL clause filters grouped records generated by a GROUP BY statement?",
    options: ["LIMIT","WHERE","ORDER BY","HAVING"],
    correctOptionIndex: 3,
    explanation: "HAVING filters aggregate result rows generated by GROUP BY calculations.",
    category: "technical"
  },
  {
    questionText: "What is middleware in Express?",
    options: ["A configuration utility","A front-end state container","A database wrapper layer","Functions that execute between receiving a request and sending a response"],
    correctOptionIndex: 3,
    explanation: "Middleware functions run in sequence, executing operations or modifying payloads before route handlers execute.",
    category: "technical"
  },
  {
    questionText: "What does CSS stand for?",
    options: ["Cascading Style Sheets","Client Style System","Computer Style Sheets","Centralised Styling Script"],
    correctOptionIndex: 0,
    explanation: "CSS is Cascading Style Sheets, defining aesthetic attributes of HTML layouts.",
    category: "technical"
  },
  {
    questionText: "Which JavaScript construct catches runtime execution errors?",
    options: ["try...catch","throw...error","switch...case","if...else"],
    correctOptionIndex: 0,
    explanation: "try...catch blocks capture thrown errors during execution without crashing threads.",
    category: "technical"
  },
  {
    questionText: "What is a Foreign Key?",
    options: ["A non-relational document index","A key mutator variable","An external authentication token","A database column that references the primary key of another table to link them"],
    correctOptionIndex: 3,
    explanation: "Foreign keys enforce referential integrity between relational tables.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of npm?",
    options: ["A style compiler framework","A database replication engine","A network routing protocol","A package manager for JavaScript dependencies"],
    correctOptionIndex: 3,
    explanation: "npm coordinates libraries, packages, and custom build scripts.",
    category: "technical"
  },
  {
    questionText: "What does AJAX stand for?",
    options: ["Advanced Joint API Exchange","Auto Javascript Analysis X-type","Asynchronous Joint Action XML","Asynchronous JavaScript and XML"],
    correctOptionIndex: 3,
    explanation: "AJAX updates web page segments asynchronously using client background requests.",
    category: "technical"
  },
  {
    questionText: "Which database transaction property guarantees updates are saved even if a power failure occurs?",
    options: ["Consistency","Isolation","Atomicity","Durability"],
    correctOptionIndex: 3,
    explanation: "Durability guarantees committed transactions survive system failures.",
    category: "technical"
  },
];


const dataAnalystMcqs = [
  {
    questionText: "What is the primary purpose of a JOIN clause in SQL?",
    options: ["To combine rows from two or more tables based on a related column","To delete duplicate records","To change column data formats","To calculate sum statistics of rows"],
    correctOptionIndex: 0,
    explanation: "JOIN clauses combine columns from tables based on matching values in shared reference keys.",
    category: "technical"
  },
  {
    questionText: "What is the difference between INNER JOIN and LEFT JOIN?",
    options: ["INNER JOIN is faster but limits search fields","There is no functional difference","LEFT JOIN only returns matching rows","INNER JOIN returns only matching rows; LEFT JOIN returns all rows from left table plus matching rows from right table"],
    correctOptionIndex: 3,
    explanation: "INNER JOIN discards unmatched rows. LEFT JOIN retains all records from the left table.",
    category: "technical"
  },
  {
    questionText: "Which pandas function loads a CSV file into a DataFrame?",
    options: ["pd.load_csv()","pd.get_csv()","pd.read_csv()","pd.open_csv()"],
    correctOptionIndex: 2,
    explanation: "read_csv() is the standard pandas function for loading CSV files.",
    category: "technical"
  },
  {
    questionText: "What is the difference between mean and median?",
    options: ["Mean is the most frequent value","Mean is the average; median is the middle value when sorted","Mean cannot be computed on float values","Median is highly affected by outliers"],
    correctOptionIndex: 1,
    explanation: "The mean is the average. The median is the physical midpoint of sorted data, making it robust against outlier distortions.",
    category: "technical"
  },
  {
    questionText: "What does the SQL GROUP BY clause accomplish?",
    options: ["Deletes redundant records from databases","Sorts query outputs alphabetically","Attaches matching tags to index columns","Groups rows that have the same values into summary rows"],
    correctOptionIndex: 3,
    explanation: "GROUP BY partitions data on specified columns, letting aggregate functions compute values for each group.",
    category: "technical"
  },
  {
    questionText: "What is correlation?",
    options: ["A proof that one event causes another","A method for normalization of variables","A statistical measure of the strength and direction of linear relationships between variables","The average difference of variable coordinates"],
    correctOptionIndex: 2,
    explanation: "Correlation quantifies relationships between variables.",
    category: "technical"
  },
  {
    questionText: "Which SQL function counts the number of non-null records in a column?",
    options: ["CALC()","SUM()","COUNT()","TOTAL()"],
    correctOptionIndex: 2,
    explanation: "COUNT() returns the number of records, ignoring NULL fields.",
    category: "technical"
  },
  {
    questionText: "What is the main goal of data cleaning?",
    options: ["Developing user interface dashboards","Uploading databases to cloud servers","Designing database tables from scratch","Identifying and correcting corrupt, inaccurate, or missing records from raw datasets"],
    correctOptionIndex: 3,
    explanation: "Data cleaning repairs discrepancies, duplicates, null values, and corrupt records.",
    category: "technical"
  },
  {
    questionText: "Which chart is best suited for showing distributions of continuous numeric data?",
    options: ["Histogram","Gantt Chart","Pie Chart","Line Chart"],
    correctOptionIndex: 0,
    explanation: "Histograms aggregate continuous data into range bins, displaying frequency distributions.",
    category: "technical"
  },
  {
    questionText: "What is A/B Testing?",
    options: ["Compiling python operations to assembly","Checking model codes for syntax bugs","Testing database configurations against backups","A randomized experiment comparing two versions to evaluate performance metrics"],
    correctOptionIndex: 3,
    explanation: "A/B testing runs randomized tests on control groups to evaluate changes statistically.",
    category: "technical"
  },
  {
    questionText: "Which SQL operator searches for specific text patterns?",
    options: ["IN","BETWEEN","EXISTS","LIKE"],
    correctOptionIndex: 3,
    explanation: "LIKE enables wildcard matching in text columns.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of SQL window functions?",
    options: ["To backup database tables in windows","To limit request query ports","To perform calculations across a set of table rows related to the current row without grouping them","To configure interface grids"],
    correctOptionIndex: 2,
    explanation: "Window functions calculate metrics across partitions while keeping individual row details.",
    category: "technical"
  },
  {
    questionText: "Which statistical metric represents the value that appears most frequently in a dataset?",
    options: ["Variance","Median","Mean","Mode"],
    correctOptionIndex: 3,
    explanation: "The mode is the value with the highest occurrence frequency in a dataset.",
    category: "technical"
  },
  {
    questionText: "In Python, which pandas function drops duplicate rows?",
    options: ["df.remove_duplicates()","df.clean()","df.drop_duplicates()","df.unique()"],
    correctOptionIndex: 2,
    explanation: "drop_duplicates() deletes redundant rows.",
    category: "technical"
  },
  {
    questionText: "What does ETL stand for in data pipelines?",
    options: ["Execution, Translation, Logic","Estimate, Tag, Locate","Evaluate, Transfer, List","Extract, Transform, Load"],
    correctOptionIndex: 3,
    explanation: "ETL describes Extracting data, Transforming/cleaning it, and Loading it into warehouses.",
    category: "technical"
  },
  {
    questionText: "What is an outlier?",
    options: ["A data point that deviates significantly from other observations in the dataset","A variable whose value is constantly negative","A dataset segment stored on backup disks","An unindexed database column"],
    correctOptionIndex: 0,
    explanation: "Outliers are data points that lie far from the majority of observations.",
    category: "technical"
  },
  {
    questionText: "Which Python visualization library is built on top of Matplotlib and offers beautiful defaults?",
    options: ["Seaborn","django","pandas","numpy"],
    correctOptionIndex: 0,
    explanation: "Seaborn is a statistical plotting library offering polished chart presets.",
    category: "technical"
  },
  {
    questionText: "What does the SQL command 'UNION' do?",
    options: ["Resets row index values","Creates connections between tables","Executes queries in parallel clusters","Combines the results of two or more SELECT queries into a single result set, removing duplicates"],
    correctOptionIndex: 3,
    explanation: "UNION appends query outputs vertically, filtering out duplicate values.",
    category: "technical"
  },
  {
    questionText: "What is the primary function of a data warehouse?",
    options: ["To deploy real-time web applications","To cache active user session credentials","To execute high-frequency automated trades","To consolidate and store historical data from multiple sources for reporting and analysis"],
    correctOptionIndex: 3,
    explanation: "Warehouses aggregate historical data, optimized for analytical reads rather than transactional writes.",
    category: "technical"
  },
  {
    questionText: "Which SQL clause limits the number of rows returned by a query?",
    options: ["LIMIT","WHERE","HAVING","GROUP BY"],
    correctOptionIndex: 0,
    explanation: "The LIMIT clause restricts the row count of the returned dataset.",
    category: "technical"
  },
  {
    questionText: "What is standard deviation?",
    options: ["The total count of rows in a database","A measure of data dispersion or variation relative to the mean","The margin of error in classifications","The average value of a numeric variable"],
    correctOptionIndex: 1,
    explanation: "Standard deviation quantifies the spread of data points from their mean.",
    category: "technical"
  },
  {
    questionText: "Which python function returns summary statistics of a pandas DataFrame?",
    options: ["df.describe()","df.info()","df.summary()","df.stats()"],
    correctOptionIndex: 0,
    explanation: "describe() calculates count, mean, standard deviation, min, max, and quantiles.",
    category: "technical"
  },
  {
    questionText: "What is the coefficient of determination (R-Squared)?",
    options: ["The probability of rejecting null hypotheses","The proportion of variance in the dependent variable that is predictable from the independent variables","The ratio of column indices in tables","The average prediction error of regression trees"],
    correctOptionIndex: 1,
    explanation: "R-squared measures how well regression predictions approximate actual target data points.",
    category: "technical"
  },
  {
    questionText: "What is a dashboard?",
    options: ["A database monitoring script","A visual interface displaying key performance indicators (KPIs) and operational metrics","An authentication page interface","A compiler running code analysis"],
    correctOptionIndex: 1,
    explanation: "Dashboards consolidate complex data structures into visual charts.",
    category: "technical"
  },
  {
    questionText: "What is a p-value?",
    options: ["The learning rate increment step","The probability of database connection failure","The statistical count of positive classification labels","The probability of obtaining test results at least as extreme as observed, assuming the null hypothesis is true"],
    correctOptionIndex: 3,
    explanation: "P-values evaluate statistical significance. Low p-values reject null hypotheses.",
    category: "technical"
  },
  {
    questionText: "Which database system is column-oriented and optimized for analytical queries?",
    options: ["PostgreSQL","MySQL","ClickHouse / Snowflake","MongoDB"],
    correctOptionIndex: 2,
    explanation: "ClickHouse and Snowflake are columnar databases designed for fast analytical processing.",
    category: "technical"
  },
  {
    questionText: "In SQL, what is the default sorting direction of ORDER BY?",
    options: ["Index order","Descending (DESC)","Ascending (ASC)","Random"],
    correctOptionIndex: 2,
    explanation: "ORDER BY defaults to ascending (ASC) order.",
    category: "technical"
  },
  {
    questionText: "What does the pandas function df.groupby() accomplish?",
    options: ["Splits a DataFrame into groups based on some criteria","Sorts data by timestamp index","Deletes missing data columns","Joins two data tables"],
    correctOptionIndex: 0,
    explanation: "groupby() partitions DataFrame rows for aggregate processing.",
    category: "technical"
  },
  {
    questionText: "Which chart is best suited for showing correlations between two continuous variables?",
    options: ["Donut Chart","Bar Chart","Pie Chart","Scatter Plot"],
    correctOptionIndex: 3,
    explanation: "Scatter plots map variables onto Cartesian coordinates, showing linear or non-linear correlation patterns.",
    category: "technical"
  },
  {
    questionText: "What is data visualization?",
    options: ["The representation of information and data in graphical formats","Storing images in cloud folders","The layout code mapping UI files","Converting text data to numeric matrices"],
    correctOptionIndex: 0,
    explanation: "Visualization represents datasets graphically.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of SQL subqueries?",
    options: ["A request path mapper","An indexing configuration command","A database backup copy","A query nested inside another SQL statement to filter or resolve data"],
    correctOptionIndex: 3,
    explanation: "Subqueries supply contextual filtered inputs to outer SQL queries.",
    category: "technical"
  },
  {
    questionText: "What is the definition of variance?",
    options: ["The probability of test errors","The difference between maximum and minimum values","The total count of outliers","The average of squared deviations from the mean"],
    correctOptionIndex: 3,
    explanation: "Variance measures data spread by averaging squared differences from the mean.",
    category: "technical"
  },
  {
    questionText: "Which SQL function returns the average value of a numeric column?",
    options: ["SUM()","AVERAGE()","AVG()","MEAN()"],
    correctOptionIndex: 2,
    explanation: "AVG() computes the mean value of numeric columns.",
    category: "technical"
  },
  {
    questionText: "What is standard normal distribution?",
    options: ["A database layout design template","A distribution containing no outlier values","A uniform distribution ranging from 0 to 100","A normal distribution with a mean of 0 and a standard deviation of 1"],
    correctOptionIndex: 3,
    explanation: "Standard normal distributions scale normal curves around 0 with a spread of 1.",
    category: "technical"
  },
  {
    questionText: "What is pandas in Python?",
    options: ["A server loading utility","A graphical UI styling framework","A relational database package","A data manipulation library offering structured DataFrame objects"],
    correctOptionIndex: 3,
    explanation: "pandas is a popular Python data analysis library.",
    category: "technical"
  },
  {
    questionText: "Which SQL keyword filters rows returned by SELECT queries based on conditions?",
    options: ["HAVING","LIMIT","WHERE","ORDER BY"],
    correctOptionIndex: 2,
    explanation: "WHERE filters rows before any groupings are applied.",
    category: "technical"
  },
  {
    questionText: "What is A/B testing statistical power?",
    options: ["The database execution speed metric","The number of users in variant groups","The server load capacity during tests","The probability of correctly rejecting the null hypothesis when a true effect exists"],
    correctOptionIndex: 3,
    explanation: "Statistical power measures a test's ability to detect true differences.",
    category: "technical"
  },
  {
    questionText: "What is exploratory data analysis (EDA)?",
    options: ["Loading data into staging folders","Developing database table models","Analyzing datasets to summarize their main characteristics, often using visual methods","Configuring user auth sessions"],
    correctOptionIndex: 2,
    explanation: "EDA investigates data patterns, anomalies, and statistics before modeling begins.",
    category: "technical"
  },
  {
    questionText: "Which Python function returns the first few rows of a pandas DataFrame?",
    options: ["df.peek()","df.head()","df.show()","df.first()"],
    correctOptionIndex: 1,
    explanation: "head() outputs the first few rows of a DataFrame.",
    category: "technical"
  },
  {
    questionText: "What does the SQL command 'COALESCE' do?",
    options: ["Returns the first non-null expression in the list","Combines multiple table columns","Deletes columns containing null values","Encrypts column cell values"],
    correctOptionIndex: 0,
    explanation: "COALESCE returns the first non-null argument, useful for providing fallback values.",
    category: "technical"
  },
  {
    questionText: "What is correlation coefficient range?",
    options: ["-1 to 1","0 to 100","0 to 1","-infinity to infinity"],
    correctOptionIndex: 0,
    explanation: "Correlation ranges from -1 (perfect negative) to 1 (perfect positive).",
    category: "technical"
  },
  {
    questionText: "What is statistical significance?",
    options: ["Likelihood that a result is not caused by random chance, evaluated via p-value","The duration of testing runs","The total count of column indices","The size of datasets in memory"],
    correctOptionIndex: 0,
    explanation: "Significant results suggest changes are due to real effects rather than sampling noise.",
    category: "technical"
  },
  {
    questionText: "Which SQL command modifies existing records in a table?",
    options: ["INSERT","MODIFY","UPDATE","ALTER TABLE"],
    correctOptionIndex: 2,
    explanation: "UPDATE modifies existing values inside rows.",
    category: "technical"
  },
  {
    questionText: "What is data mining?",
    options: ["Encrypting database backup files","Extracting physical server hard drives","Deleting duplicate records","The process of discovering patterns in large datasets using machine learning and statistics"],
    correctOptionIndex: 3,
    explanation: "Data mining extracts insights and patterns from large structured datasets.",
    category: "technical"
  },
  {
    questionText: "Which Python library offers fast numerical operations on multi-dimensional arrays?",
    options: ["matplotlib","Flask","NumPy","pandas"],
    correctOptionIndex: 2,
    explanation: "NumPy provides optimized array structures and mathematical routines.",
    category: "technical"
  },
  {
    questionText: "Which SQL operator searches for values within a range?",
    options: ["IN","EXISTS","LIKE","BETWEEN"],
    correctOptionIndex: 3,
    explanation: "BETWEEN selects values within a range.",
    category: "technical"
  },
  {
    questionText: "What is data normalization?",
    options: ["Sorting table rows by index key","Scaling numeric values to a standard range (e.g. 0 to 1)","Structuring databases to limit redundancies","Saving data to disk storage"],
    correctOptionIndex: 1,
    explanation: "Data normalization scales numerical values to consistent ranges.",
    category: "technical"
  },
  {
    questionText: "What is a pivot table?",
    options: ["A network routing registry chart","A style configuration framework sheet","A database mapping layout index","A table that summarizes and aggregates data from a more extensive table"],
    correctOptionIndex: 3,
    explanation: "Pivot tables dynamically aggregate and group data.",
    category: "technical"
  },
  {
    questionText: "Which chart is best suited for showing trends over time?",
    options: ["Line Chart","Bar Chart","Pie Chart","Scatter Plot"],
    correctOptionIndex: 0,
    explanation: "Line charts map sequence values across chronological axes, highlighting trends.",
    category: "technical"
  },
  {
    questionText: "What does the SQL COUNT(DISTINCT column) do?",
    options: ["Counts all table rows","Counts the number of unique non-null values in a column","Counts null values","Splits rows into groups"],
    correctOptionIndex: 1,
    explanation: "COUNT(DISTINCT) returns the count of unique values in the specified column.",
    category: "technical"
  },
];


const devopsMcqs = [
  {
    questionText: "What is the primary goal of Infrastructure as Code (IaC)?",
    options: ["To backup physical server units manually","To build responsive web app interfaces","To encrypt user password values","To manage and provision infrastructure resources using machine-readable configuration files"],
    correctOptionIndex: 3,
    explanation: "IaC tools like Terraform enable programmatic definition, deployment, and versioning of hardware configurations.",
    category: "technical"
  },
  {
    questionText: "Which tool is standard for container orchestration in cloud systems?",
    options: ["Kubernetes","Vagrant","Docker Compose","Jenkins"],
    correctOptionIndex: 0,
    explanation: "Kubernetes coordinates container clusters, managing deployments, scaling, and load-balancing automatically.",
    category: "technical"
  },
  {
    questionText: "What does CI/CD stand for in DevOps?",
    options: ["Central Indexing and Database Cache","Cloud Instance and Cluster Domain","Continuous Integration and Continuous Deployment","Common Interface and Client Distribution"],
    correctOptionIndex: 2,
    explanation: "CI/CD automates code integration, testing, build generations, and production releases.",
    category: "technical"
  },
  {
    questionText: "In git, what is the main purpose of a pull request?",
    options: ["To secure API connections","To download files to desktops","To propose changes from one branch and request review before merging into another","To delete repository records"],
    correctOptionIndex: 2,
    explanation: "Pull requests prompt review, discussions, and automation tests before integrating updates into code bases.",
    category: "technical"
  },
  {
    questionText: "What is blue-green deployment?",
    options: ["Using two identical environments (one idle, one active) to minimize release downtime and risks","A method for profiling memory performance metrics","Alternating CSS styling templates","Running test segments on isolated databases"],
    correctOptionIndex: 0,
    explanation: "Blue-green releases shift traffic from environment A (blue) to B (green) instantly, allowing quick rollback support.",
    category: "technical"
  },
  {
    questionText: "Which file format is standard for defining Terraform configurations?",
    options: ["XML","YAML","HCL (HashiCorp Configuration Language)","JSON"],
    correctOptionIndex: 2,
    explanation: "Terraform uses HCL (.tf) files to describe infrastructure modules and declarations.",
    category: "technical"
  },
  {
    questionText: "What does SRE stand for?",
    options: ["Security Registry Entry","Server Routing Extension","Site Reliability Engineering","System Recovery Engine"],
    correctOptionIndex: 2,
    explanation: "SRE applies software engineering practices to IT operations, optimizing system scalability and reliability.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of Prometheus in monitoring stacks?",
    options: ["A time-series database and monitoring tool designed for collecting service metrics","A token-based API authentication gate","A relational database storage engine","A CSS animation library"],
    correctOptionIndex: 0,
    explanation: "Prometheus polls metric endpoints of targets, storing quantitative data logs for alerts and dashboards.",
    category: "technical"
  },
  {
    questionText: "Which AWS service is primary for renting virtual servers?",
    options: ["Lambda","S3 (Simple Storage Service)","EC2 (Elastic Compute Cloud)","RDS (Relational Database)"],
    correctOptionIndex: 2,
    explanation: "EC2 provides resizable virtual machine compute instances on demand.",
    category: "technical"
  },
  {
    questionText: "What is an AWS S3 bucket designed for?",
    options: ["Scalable object storage for files, backups, and static assets","Executing relational SQL database transactions","Compiling code binaries","Routing DNS web domain addresses"],
    correctOptionIndex: 0,
    explanation: "S3 offers secure, high-durability object storage for unstructured data blobs.",
    category: "technical"
  },
  {
    questionText: "What does Docker build compile?",
    options: ["A Docker Image from a Dockerfile instruction sheet","A styling template stylesheet","A database index table structure","An authentication route payload"],
    correctOptionIndex: 0,
    explanation: "Docker build executes step commands in a Dockerfile, packaging files into runnable images.",
    category: "technical"
  },
  {
    questionText: "In Kubernetes, what is a Pod?",
    options: ["A database indexing folder","A server cooling hardware rack","The smallest deployable unit representing a single instance of a running process","A styling color configuration"],
    correctOptionIndex: 2,
    explanation: "Pods encapsulate one or more containers, sharing storage, networks, and configurations.",
    category: "technical"
  },
  {
    questionText: "What is GitOps?",
    options: ["Using Git repositories as the single source of truth for declarative infrastructure and application states","A method for monitoring server bandwidth parameters","Hosting code on local private drives","Developing desktop Git GUI platforms"],
    correctOptionIndex: 0,
    explanation: "GitOps automates cloud configurations by syncing active infrastructure states directly with version-controlled descriptors.",
    category: "technical"
  },
  {
    questionText: "Which tool is commonly used to automate CI/CD pipeline runs?",
    options: ["Prometheus","Ansible","Jenkins / GitHub Actions","Docker Desktop"],
    correctOptionIndex: 2,
    explanation: "Jenkins and GitHub Actions listen to code events, compiling, checking, and deploying builds on triggers.",
    category: "technical"
  },
  {
    questionText: "What does the Ansible tool excel at?",
    options: ["Database index optimization","Compiling Java program binaries","Configuration management, application deployment, and task automation","Web interface layouts styling"],
    correctOptionIndex: 2,
    explanation: "Ansible executes playbooks to configure remote environments agentlessly via SSH.",
    category: "technical"
  },
  {
    questionText: "What is horizontal auto-scaling?",
    options: ["Expanding system network bandwidth ranges","Upgrading server CPU and memory specifications","Scaling database index column widths","Adding or removing server instances dynamically based on workload demands"],
    correctOptionIndex: 3,
    explanation: "Horizontal scaling adjusts server counts (out/in), while vertical scaling adjusts server sizes (up/down).",
    category: "technical"
  },
  {
    questionText: "What is the role of a reverse proxy like Nginx?",
    options: ["To back up database records to disk","To compress styling layouts dynamically","To route requests, balance load, and handle SSL termination before requests reach backend services","To run unit test suites in loops"],
    correctOptionIndex: 2,
    explanation: "Nginx acts as a gateway intercepting external requests, proxying them to internal application servers.",
    category: "technical"
  },
  {
    questionText: "What is canary deployment?",
    options: ["A pattern for checking memory leaks","Generating mock database entries","Releasing new updates to a tiny fraction of users first before rolling it out globally","Testing layouts on old browsers"],
    correctOptionIndex: 2,
    explanation: "Canary releases validate new builds on limited production traffic to limit potential blast radius.",
    category: "technical"
  },
  {
    questionText: "Which AWS database service provides managed relational databases?",
    options: ["Redshift","ElastiCache","DynamoDB","RDS (Relational Database Service)"],
    correctOptionIndex: 3,
    explanation: "RDS manages database engines like PostgreSQL, MySQL, and Oracle automatically.",
    category: "technical"
  },
  {
    questionText: "What does Serverless framework manage?",
    options: ["Front-end routing pages configurations","Elimination of computer networks","Database indexing automation","Deployments of code functions to serverless platforms like AWS Lambda"],
    correctOptionIndex: 3,
    explanation: "Serverless abstracts configuration, packaging and uploading code scripts as cloud functions.",
    category: "technical"
  },
  {
    questionText: "What is a major benefit of microservice architectures?",
    options: ["Lower total system hardware costs","Simpler project file structures","Guaranteed single-point transaction consistency","Decoupled, independent deployments and scalability of small services"],
    correctOptionIndex: 3,
    explanation: "Microservices let development teams build, deploy, and scale service modules independently.",
    category: "technical"
  },
  {
    questionText: "In cloud architectures, what is the 'uptime' objective?",
    options: ["High Availability","Data warehousing capacity limits","Quantized data compression","Routing security authentications"],
    correctOptionIndex: 0,
    explanation: "High availability designs ensure systems remain operational with minimal downtime.",
    category: "technical"
  },
  {
    questionText: "What does IaC stand for?",
    options: ["Index and Configuration","Infrastructure as Code","Interactive API Connection","Instance as Component"],
    correctOptionIndex: 1,
    explanation: "IaC manages infrastructure programmatically using machine-readable configurations.",
    category: "technical"
  },
  {
    questionText: "Which tool is commonly used to visualize metrics dashboard layouts?",
    options: ["Docker","Prometheus","Grafana","Kubernetes"],
    correctOptionIndex: 2,
    explanation: "Grafana aggregates and visualizes metric logs from databases like Prometheus or InfluxDB.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of DNS in networking?",
    options: ["Translating human-readable domain names into IP addresses","Scaling server processor threads","Filtering inbound malware files","Routing database query actions"],
    correctOptionIndex: 0,
    explanation: "DNS (Domain Name System) translates domains like 'google.com' to numeric IP addresses.",
    category: "technical"
  },
  {
    questionText: "What is a content delivery network (CDN)?",
    options: ["A local user authentication gateway","A system of distributed servers that deliver web content to users based on geographic location","A package manager script library","A database backups replication queue"],
    correctOptionIndex: 1,
    explanation: "CDNs cache static assets closer to users, reducing latency and page load times.",
    category: "technical"
  },
  {
    questionText: "Which command lists running Docker containers?",
    options: ["docker images","docker run","docker ps","docker list"],
    correctOptionIndex: 2,
    explanation: "docker ps lists active container processes, status, and ports.",
    category: "technical"
  },
  {
    questionText: "What is YAML primarily used for in DevOps?",
    options: ["Running database index selections","Designing styling layout graphics","Coding server side application logic","Writing configuration files for CI/CD pipelines, Docker Compose, and Kubernetes manifests"],
    correctOptionIndex: 3,
    explanation: "YAML's indentation-based syntax makes it a standard for cloud configuration files.",
    category: "technical"
  },
  {
    questionText: "What is the principal benefit of containerization?",
    options: ["Eliminating database storage needs","Consistency of runtime environments across different development and server platforms","Encrypting user browser session variables","Reducing application logic size requirements"],
    correctOptionIndex: 1,
    explanation: "Containers package applications with dependencies, ensuring consistent runtime behavior.",
    category: "technical"
  },
  {
    questionText: "What does the git clone command accomplish?",
    options: ["Creates a local copy of a remote Git repository","Compiles source codes into binaries","Uploads files to hosting directories","Deletes target repository branches"],
    correctOptionIndex: 0,
    explanation: "Git clone pulls down a remote repository folder and initializes tracking branches locally.",
    category: "technical"
  },
  {
    questionText: "In cloud models, what is multi-tenancy?",
    options: ["Having multiple developers edit the same database","Running multiple operating systems on a server","Deploying applications across multiple cloud providers","A single software instance serving multiple distinct customer organizations (tenants)"],
    correctOptionIndex: 3,
    explanation: "Multi-tenant platforms isolate tenant data logically while sharing compute resources.",
    category: "technical"
  },
  {
    questionText: "What does Kubernetes kubectl utility do?",
    options: ["Command-line tool to inspect and control Kubernetes clusters","A compiler running Javascript functions","A hosting dashboard interface","A database index repair command"],
    correctOptionIndex: 0,
    explanation: "kubectl interacts with Kubernetes APIs to deploy resources and monitor cluster status.",
    category: "technical"
  },
  {
    questionText: "What is a rolling update in Kubernetes?",
    options: ["Replacing old Pod instances with new ones gradually to avoid service downtime","Reverting database rows to historical timestamps","Deleting unused containers from registries","Restarting all server hardware nodes concurrently"],
    correctOptionIndex: 0,
    explanation: "Rolling updates roll out changes incrementally, maintaining system availability during updates.",
    category: "technical"
  },
  {
    questionText: "Which AWS service enables running serverless code snippets on triggers?",
    options: ["AWS EC2","AWS CloudFront","AWS Lambda","AWS RDS"],
    correctOptionIndex: 2,
    explanation: "AWS Lambda executes code functions in response to events, scaling resources automatically.",
    category: "technical"
  },
  {
    questionText: "What does the term 'idempotency' mean in IaC deployments?",
    options: ["System processes execute concurrently on servers","Data tables share matching constraint structures","Running configuration files multiple times yields the exact same outcome without side effects","Code syntax compiles without type checking warnings"],
    correctOptionIndex: 2,
    explanation: "Idempotence ensures IaC scripts only apply differences needed to reach the desired state.",
    category: "technical"
  },
  {
    questionText: "What is a reverse DNS lookup?",
    options: ["A method for routing network requests","Updating domain addresses in databases","Filtering spam email servers using spam files","Resolving an IP address back to its associated domain name"],
    correctOptionIndex: 3,
    explanation: "Reverse DNS checks the domain name mapped to an IP address.",
    category: "technical"
  },
  {
    questionText: "Which metric measures the average time required to recover a system from failure?",
    options: ["SLA (Service Level Agreement)","Throughput","MTTR (Mean Time to Repair)","MTBF (Mean Time Between Failures)"],
    correctOptionIndex: 2,
    explanation: "MTTR measures operational recovery speed, evaluating system repair efficiency.",
    category: "technical"
  },
  {
    questionText: "What is a key-value store database?",
    options: ["A styling layout mapping variables","A non-relational database using key-value pair structures to access documents","An encrypted registry storing password hashes","An SQL database using tables and joins"],
    correctOptionIndex: 1,
    explanation: "Key-value stores (e.g. Redis) fetch values using unique keys, providing high speed.",
    category: "technical"
  },
  {
    questionText: "What does the term 'artifact' refer to in CI/CD build scripts?",
    options: ["Deployable file packages (like JAR, WAR, or Docker images) generated during build steps","Historical code files deleted from repos","Configuration keys stored in settings databases","System documentation manuals"],
    correctOptionIndex: 0,
    explanation: "Artifacts are compiled, tested binaries generated by pipelines, ready for deployment.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of load balancers?",
    options: ["Running compilation tasks in background queues","Encrypting communication packets","Backing up database tables in parallel paths","Distributing network traffic across multiple backend servers to prevent overload"],
    correctOptionIndex: 3,
    explanation: "Load balancers distribute traffic across instances, improving reliability and capacity.",
    category: "technical"
  },
  {
    questionText: "What is a main benefit of IaC version control?",
    options: ["Protecting API keys automatically","Simplifying web design styling files","Tracking and auditing infrastructure changes over time in Git logs","Reducing server renting costs"],
    correctOptionIndex: 2,
    explanation: "IaC version control lets teams track, review, and revert infrastructure updates like code.",
    category: "technical"
  },
  {
    questionText: "Which command restarts a system service on Linux systems?",
    options: ["shutdown -r now","systemctl restart service_name","service_name restart","restart -s service_name"],
    correctOptionIndex: 1,
    explanation: "systemctl is the standard systemd command utility for managing services.",
    category: "technical"
  },
  {
    questionText: "What is the role of HashiCorp Vault?",
    options: ["Monitoring server processor temperatures","Securing, storing, and controlling access to tokens, passwords, and API keys","Hosting repository files online","Compiling Javascript codes to binaries"],
    correctOptionIndex: 1,
    explanation: "Vault manages secrets, encrypting sensitive credentials and API tokens dynamically.",
    category: "technical"
  },
  {
    questionText: "What does JSON stands for?",
    options: ["Java System Object Node","Joint System Object Network","JavaScript Object Notation","Junction Style Object Node"],
    correctOptionIndex: 2,
    explanation: "JSON is JavaScript Object Notation, a lightweight data interchange format.",
    category: "technical"
  },
  {
    questionText: "In git, what is a merge conflict?",
    options: ["When push requests are blocked by rate limiters","When competing changes are made to the same line of a file, requiring manual resolution","When branch files are too large for limits","When credentials fail during repository checks"],
    correctOptionIndex: 1,
    explanation: "Merge conflicts occur when Git cannot merge competing file changes automatically.",
    category: "technical"
  },
  {
    questionText: "What is the primary function of cloud-init scripts?",
    options: ["Compiling code projects during pipelines","Checking backend API health status","Automating early initialization and configuration of cloud server instances on first boot","Running database backups on schedules"],
    correctOptionIndex: 2,
    explanation: "cloud-init configures server packages, SSH keys, and configurations on launch.",
    category: "technical"
  },
  {
    questionText: "What is a health check endpoint?",
    options: ["A dashboard showing developer profiles","A security checker logging user activities","A simple route (like /api/health) returned to load balancers to prove a server is online","A database query selecting table indices"],
    correctOptionIndex: 2,
    explanation: "Health checks verify system availability, allowing load balancers to route traffic away from offline nodes.",
    category: "technical"
  },
  {
    questionText: "What does hybrid cloud represent?",
    options: ["Using multiple cloud provider databases","Running servers on both Linux and Windows platforms","Combining on-premise private infrastructure with public cloud platforms","Syncing files across local and staging clusters"],
    correctOptionIndex: 2,
    explanation: "Hybrid clouds integrate private datacenters with public clouds for flexibility.",
    category: "technical"
  },
  {
    questionText: "Which file coordinates services, networks, and volumes in Docker Compose?",
    options: ["docker-compose.yml","package.json","compose.config","Dockerfile"],
    correctOptionIndex: 0,
    explanation: "docker-compose.yml defines multi-container applications and configurations.",
    category: "technical"
  },
  {
    questionText: "What is a webhook?",
    options: ["An API route fetching database table arrays","A browser extensions styling wrapper","A user-defined HTTP callback triggered by events in a system to notify external services","A security validation algorithm"],
    correctOptionIndex: 2,
    explanation: "Webhooks push real-time notifications to external systems when events occur.",
    category: "technical"
  },
];


const cybersecurityMcqs = [
  {
    questionText: "What is the primary goal of cryptography?",
    options: ["To coordinate server load distributions","To compress files before storage","To speed up page loading calculations","To secure communications in the presence of adversarial third parties"],
    correctOptionIndex: 3,
    explanation: "Cryptography enforces confidentiality, integrity, authenticity, and non-repudiation.",
    category: "technical"
  },
  {
    questionText: "What is the difference between symmetric and asymmetric encryption?",
    options: ["Symmetric uses one key for both encryption and decryption; Asymmetric uses public/private key pairs","Asymmetric is only used for databases","Asymmetric is much faster than symmetric","Symmetric does not support password logins"],
    correctOptionIndex: 0,
    explanation: "Symmetric algorithms use a single key. Asymmetric systems use public/private key pairs to secure data exchange.",
    category: "technical"
  },
  {
    questionText: "What is SQL injection (SQLi)?",
    options: ["A method for bulk importing database files","A vulnerability where malicious SQL statements are injected into entry fields for execution","Encrypting database tables automatically","Deleting duplicate records using scripts"],
    correctOptionIndex: 1,
    explanation: "SQLi lets attackers bypass auth, access, or modify backend databases by injecting SQL commands.",
    category: "technical"
  },
  {
    questionText: "What does HTTPS stand for?",
    options: ["Hyperlink Traditional Security","High Technology Security Protocol","Hosting Target Security Protocol","Hypertext Transfer Protocol Secure"],
    correctOptionIndex: 3,
    explanation: "HTTPS encrypts communications between browsers and servers using TLS/SSL.",
    category: "technical"
  },
  {
    questionText: "What is a phishing attack?",
    options: ["Injecting malware scripts into database fields","Flooding servers with request traffic","Social engineering where attackers spoof emails or sites to steal sensitive data","A brute force password login attack"],
    correctOptionIndex: 2,
    explanation: "Phishing tricks users into revealing credentials or installing malware using fake emails or sites.",
    category: "technical"
  },
  {
    questionText: "Which hashing algorithm is standard for storing passwords securely?",
    options: ["Base64","bcrypt / Argon2","SHA-1","MD5"],
    correctOptionIndex: 1,
    explanation: "bcrypt and Argon2 use salting and key stretching, making them resistant to brute-force attacks.",
    category: "technical"
  },
  {
    questionText: "What is a Distributed Denial of Service (DDoS) attack?",
    options: ["A security block preventing database queries","A script that brute forces password strings","Flooding a network or server with traffic from multiple sources to make it unavailable","Deleting system configuration files"],
    correctOptionIndex: 2,
    explanation: "DDoS attacks disrupt target systems by overwhelming them with traffic from coordinated botnets.",
    category: "technical"
  },
  {
    questionText: "What does MFA stand for in security?",
    options: ["Main Frame Authentication","Matrix File Access","Multiple Feature Array","Multi-Factor Authentication"],
    correctOptionIndex: 3,
    explanation: "MFA requires multiple verification factors (knowledge, possession, inherence) for access.",
    category: "technical"
  },
  {
    questionText: "What is a firewall?",
    options: ["A styling format sheets compiler","A network security device that monitors and filters incoming and outgoing traffic based on rules","A hardware cooling server system","A program that backups database files"],
    correctOptionIndex: 1,
    explanation: "Firewalls establish barriers between trusted internal networks and untrusted external traffic.",
    category: "technical"
  },
  {
    questionText: "What is a zero-day vulnerability?",
    options: ["A backup connection failure error","A software vulnerability that is active but unknown to the vendor, leaving 0 days for patches","An authentication code expired token","A security bug that has been resolved"],
    correctOptionIndex: 1,
    explanation: "Zero-day bugs are flaws exploited by hackers before developers become aware and release patches.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of salt in password hashing?",
    options: ["Encrypting database log tables","Adding random data to inputs before hashing to prevent dictionary and rainbow table attacks","Speeding up login verifications","Compressing stored hash strings"],
    correctOptionIndex: 1,
    explanation: "Salting ensures identical passwords yield distinct hashes, neutralizing pre-computed lookup tables.",
    category: "technical"
  },
  {
    questionText: "What is a man-in-the-middle (MitM) attack?",
    options: ["A script brute-forcing admin passwords","An attacker secretly intercepts and relays communications between two parties","A server crash caused by memory leaks","Deploying database changes to active nodes"],
    correctOptionIndex: 1,
    explanation: "MitM intercepts traffic, allowing attackers to eavesdrop on or modify sensitive payloads.",
    category: "technical"
  },
  {
    questionText: "What does SOC stand for in security operations?",
    options: ["Security Operations Center","System Optimization Component","Server Output Channel","Secure Object Connection"],
    correctOptionIndex: 0,
    explanation: "A SOC is a team dedicated to monitoring, detecting, and responding to cyber threats.",
    category: "technical"
  },
  {
    questionText: "Which protocol secures email transmissions by verifying the sender domain?",
    options: ["IMAP","POP3","SPF / DKIM / DMARC","SMTP"],
    correctOptionIndex: 2,
    explanation: "SPF, DKIM, and DMARC prevent spoofing by verifying emails originate from authorized servers.",
    category: "technical"
  },
  {
    questionText: "What is a brute force attack?",
    options: ["Flooding servers with coordinate traffic","Injecting SQL script commands","Systematically testing all possible combinations until the correct password is found","A method for database index recovery"],
    correctOptionIndex: 2,
    explanation: "Brute force attacks run automated dictionary loops to crack passwords and keys.",
    category: "technical"
  },
  {
    questionText: "What does standard VPN accomplish?",
    options: ["Encrypts local desktop file folders","Establishes secure, encrypted connections over public networks to protect data","Speeds up internet connection bandwidths","Deletes tracking cache cookies"],
    correctOptionIndex: 1,
    explanation: "VPNs tunnel network traffic through encrypted connections, masking user IPs and activities.",
    category: "technical"
  },
  {
    questionText: "What is malware?",
    options: ["A styling template stylesheet","Outdated or deprecated code packages","A program managing database tables","Malicious software designed to disrupt, damage, or gain unauthorized access to computer systems"],
    correctOptionIndex: 3,
    explanation: "Malware includes viruses, worms, trojans, ransomware, and spyware designed for malicious intents.",
    category: "technical"
  },
  {
    questionText: "What is ransomware?",
    options: ["Malware that encrypts files and demands payment for decryption keys","A database caching scheduler","A script that cracks password databases","An API billing notification tool"],
    correctOptionIndex: 0,
    explanation: "Ransomware encrypts target disks, locking out users to extort payments.",
    category: "technical"
  },
  {
    questionText: "Which security model operates on the principle of 'never trust, always verify'?",
    options: ["Role-Based Access Control","Discretionary Security","Perimeter Security","Zero Trust"],
    correctOptionIndex: 3,
    explanation: "Zero Trust requires continuous validation of users and devices, assuming networks are compromised.",
    category: "technical"
  },
  {
    questionText: "What is a vulnerability scanner?",
    options: ["A script verifying API connection credentials","A tool tracking database transaction volumes","An automated tool that scans systems and networks for known security weaknesses","A code formatting compiler check"],
    correctOptionIndex: 2,
    explanation: "Scanners audit target networks and software against CVE databases to report missing patches and flaws.",
    category: "technical"
  },
  {
    questionText: "What does CVE stand for?",
    options: ["Cyber Vulnerability Entry","Centralised Variable Encryption","Common Vulnerabilities and Exposures","Computer Virus Evaluation"],
    correctOptionIndex: 2,
    explanation: "CVE is a dictionary of publicly disclosed cybersecurity vulnerabilities.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of penetration testing?",
    options: ["Analyzing user profile data sets","Automating code compilation runs","Deploying database changes to staging nodes","Simulating authorized cyberattacks on systems to evaluate security strengths"],
    correctOptionIndex: 3,
    explanation: "Penetration tests locate and exploit weaknesses to help fix flaws before attackers find them.",
    category: "technical"
  },
  {
    questionText: "Which attack exploits trust in browser sessions to submit unauthorized commands?",
    options: ["DDoS","SQL Injection","CSRF (Cross-Site Request Forgery)","XSS (Cross-Site Scripting)"],
    correctOptionIndex: 2,
    explanation: "CSRF exploits session cookies to execute actions on behalf of authenticated users.",
    category: "technical"
  },
  {
    questionText: "What is public key cryptography?",
    options: ["Bypassing authentication gates on routers","Using identical keys for all team developer accounts","Storing encryption keys on public websites","Asymmetric cryptography using public keys to encrypt and private keys to decrypt"],
    correctOptionIndex: 3,
    explanation: "Asymmetric systems let anyone encrypt data using the public key, but only the owner can decrypt it.",
    category: "technical"
  },
  {
    questionText: "What is an Intrusion Detection System (IDS)?",
    options: ["A device or software application that monitors networks for malicious activities or policy violations","A hardware entry door security check","A script that format styling stylesheet definitions","A system managing database transaction configurations"],
    correctOptionIndex: 0,
    explanation: "IDS systems inspect traffic, matching patterns to alert administrators of potential attacks.",
    category: "technical"
  },
  {
    questionText: "What does the term 'social engineering' refer to in cybersecurity?",
    options: ["Restricting internet network paths on servers","Writing algorithms for social media network feeds","Manipulating individuals into performing actions or divesting confidential information","Designing company employee profile systems"],
    correctOptionIndex: 2,
    explanation: "Social engineering targets human vulnerabilities through deception to compromise security.",
    category: "technical"
  },
  {
    questionText: "Which document outlines the security rules and guidelines of an organization?",
    options: ["API Documentation","Database Schema","Terms of Service","Security Policy"],
    correctOptionIndex: 3,
    explanation: "Security policies define guidelines, access controls, and protocols for data protection.",
    category: "technical"
  },
  {
    questionText: "What is a security key (hardware token)?",
    options: ["A password string stored in files","A database index unique column","A physical device used for secure authentication, providing cryptographic proof","A security checker logging user roles"],
    correctOptionIndex: 2,
    explanation: "Hardware tokens (e.g. YubiKey) offer strong protection against phishing by requiring physical verification.",
    category: "technical"
  },
  {
    questionText: "What is data loss prevention (DLP)?",
    options: ["Encrypting communication pipelines between nodes","Strategies and tools to ensure sensitive data is not lost, misused, or accessed by unauthorized users","Backing up database systems daily to storage servers","Compressing database logs to optimize disk space"],
    correctOptionIndex: 1,
    explanation: "DLP systems monitor and block unauthorized transfers of sensitive data.",
    category: "technical"
  },
  {
    questionText: "What does IAM stand for?",
    options: ["Identity and Access Management","Instance and Cluster Monitor","Index and Authorization Manager","Internal API Mapping"],
    correctOptionIndex: 0,
    explanation: "IAM controls user identities and permissions, managing resource access.",
    category: "technical"
  },
  {
    questionText: "What is the primary role of a certificate authority (CA)?",
    options: ["To issue and manage digital certificates that verify identities and enable HTTPS","To balance hosting request network traffic","To run automated code compiler checks","To manage database index table files"],
    correctOptionIndex: 0,
    explanation: "CAs act as trusted third parties, validating domain ownership and issuing TLS certificates.",
    category: "technical"
  },
  {
    questionText: "What is a buffer overflow?",
    options: ["Exceeding database row count limits","An anomaly where a program writes data beyond buffer boundaries, overwriting adjacent memory","Exceeding network packet size parameters","When server logging folders run out of disk storage"],
    correctOptionIndex: 1,
    explanation: "Buffer overflows occur when input exceeds allocated buffer size, potentially executing malicious code.",
    category: "technical"
  },
  {
    questionText: "What is sandboxing?",
    options: ["Deploying database changes to backup folders","Testing software builds on desktop computers","Creating styling layout mockups","Running applications in isolated environments to limit their impact on the system"],
    correctOptionIndex: 3,
    explanation: "Sandboxes run untrusted code in restricted environments, preventing access to the host system.",
    category: "technical"
  },
  {
    questionText: "What is spyware?",
    options: ["A database encryption configuration","An automated test suite checker","Malware that gathers information about users without their knowledge and sends it to third parties","A program tracking application performance metrics"],
    correctOptionIndex: 2,
    explanation: "Spyware monitors activities like keystrokes and credentials, transmitting data to attackers.",
    category: "technical"
  },
  {
    questionText: "What does SSL stand for?",
    options: ["System Security Level","Secure Server Logic","Secure Sockets Layer","Socket Security Link"],
    correctOptionIndex: 2,
    explanation: "SSL (and its successor, TLS) encrypts browser-server communications.",
    category: "technical"
  },
  {
    questionText: "What is a principal guideline of the 'least privilege' security concept?",
    options: ["Database systems should not require password logins","API keys should remain active indefinitely","System administrators should have access to all user profiles","Users should only have the minimum system access necessary to perform their jobs"],
    correctOptionIndex: 3,
    explanation: "Least privilege limits user access to the minimum permissions needed, reducing attack vectors.",
    category: "technical"
  },
  {
    questionText: "What is a security patch?",
    options: ["A configuration file backing up data","An update designed to fix a vulnerability or bug in a software application","A styling template stylesheet update","A tool monitoring network traffic patterns"],
    correctOptionIndex: 1,
    explanation: "Patches repair security flaws, protecting systems from exploitation.",
    category: "technical"
  },
  {
    questionText: "What is network segmentation?",
    options: ["Dividing database columns into tables","A method for load balancing traffic requests","Running network cables across different rooms","Splitting a network into smaller, isolated segments to improve security and control"],
    correctOptionIndex: 3,
    explanation: "Segmentation isolates network zones, restricting lateral movement if a breach occurs.",
    category: "technical"
  },
  {
    questionText: "What does standard port 443 handle?",
    options: ["FTP (File Transfer Protocol)","HTTPS (Secure Web Traffic)","SSH (Secure Shell)","HTTP (Unsecure Web Traffic)"],
    correctOptionIndex: 1,
    explanation: "Port 443 is the standard port for secure HTTPS web traffic.",
    category: "technical"
  },
  {
    questionText: "What is the primary function of an antivirus software?",
    options: ["To detect, prevent, and remove malicious software from computer systems","To route web request packet flows","To backup database tables to disks","To speed up code compilation routines"],
    correctOptionIndex: 0,
    explanation: "Antivirus software scans files and processes against signature databases to neutralize threats.",
    category: "technical"
  },
  {
    questionText: "What is data masking?",
    options: ["Creating visual data charts for dashboards","Encrypting database backup files on disk","Obfuscating sensitive data within datasets to protect user privacy","Deleting duplicate records using scripts"],
    correctOptionIndex: 2,
    explanation: "Data masking replaces sensitive values (e.g. credit card numbers) with modified proxy data.",
    category: "technical"
  },
  {
    questionText: "What is a cold site in disaster recovery?",
    options: ["A folder storing archived code repositories","A recovery backup site with power and networking, but no active hardware or data copies","A database server that is offline","A server room kept at low temperatures"],
    correctOptionIndex: 1,
    explanation: "Cold sites provide space and power, requiring hardware and data restoration during a disaster.",
    category: "technical"
  },
  {
    questionText: "What is a war driving attack?",
    options: ["Flooding web servers with coordinate requests","Searching for weak, unprotected Wi-Fi networks from a moving vehicle","Injecting script commands into databases","Cracking password files on servers"],
    correctOptionIndex: 1,
    explanation: "War driving maps vulnerable Wi-Fi networks by scanning for beacons from a moving vehicle.",
    category: "technical"
  },
  {
    questionText: "What does JWT stand for in user session controls?",
    options: ["Junction Web Technology","Java Web Transfer","Joint Wave Token","JSON Web Token"],
    correctOptionIndex: 3,
    explanation: "JWTs securely transmit claims between parties, commonly used for authentication.",
    category: "technical"
  },
  {
    questionText: "What is a rootkit?",
    options: ["A script that updates dependency packages","Malware designed to hide its presence and maintain admin-level access to a system","A programming tool to build root directories","A database index unique column key"],
    correctOptionIndex: 1,
    explanation: "Rootkits modify system files to hide processes, files, and registry entries from detection tools.",
    category: "technical"
  },
  {
    questionText: "What does standard port 22 handle?",
    options: ["HTTP (Web Traffic)","SSH (Secure Shell)","FTP (File Transfer)","SMTP (Email Transmission)"],
    correctOptionIndex: 1,
    explanation: "Port 22 is the standard port for secure SSH shell connections.",
    category: "technical"
  },
  {
    questionText: "What is a logic bomb?",
    options: ["Malicious code inserted into a program that triggers when specific conditions are met","A programming compile syntax error","An encrypted database config file","A script executing performance checks"],
    correctOptionIndex: 0,
    explanation: "Logic bombs lie dormant until triggered by events (e.g. a date) to execute payload actions.",
    category: "technical"
  },
  {
    questionText: "What is tailgating (social engineering)?",
    options: ["Syncing repository code files","Brute forcing user passwords","An unauthorized person following an authorized person into a restricted physical area","Intercepting network communications"],
    correctOptionIndex: 2,
    explanation: "Tailgating exploits courtesy or inattention to slip past physical security gates.",
    category: "technical"
  },
  {
    questionText: "Which encoding method is commonly used to transmit binary data over text-based protocols?",
    options: ["bcrypt","MD5","SHA-256","Base64"],
    correctOptionIndex: 3,
    explanation: "Base64 encodes binary data into 64 safe ASCII characters, preventing transmission errors.",
    category: "technical"
  },
  {
    questionText: "What is keylogging?",
    options: ["Encrypting variables in program files","A database index unique key mapping strategy","Malware that records keystrokes on a device to steal passwords and sensitive data","Monitoring system compile execution times"],
    correctOptionIndex: 2,
    explanation: "Keyloggers capture keyboard inputs, sending credentials and text logs to attackers.",
    category: "technical"
  },
];


const mobileMcqs = [
  {
    questionText: "What is the primary programming language recommended by Google for Android development?",
    options: ["Swift","Dart","Kotlin","Java"],
    correctOptionIndex: 2,
    explanation: "Google announced Kotlin as the preferred language for Android app development in 2019.",
    category: "technical"
  },
  {
    questionText: "What is Swift primarily used for?",
    options: ["Cloud deployment configuration scripting","iOS and macOS application development","Backend database programming","Android application development"],
    correctOptionIndex: 1,
    explanation: "Swift is Apple's open-source programming language for iOS, macOS, watchOS, and tvOS apps.",
    category: "technical"
  },
  {
    questionText: "What does APK stand for in Android?",
    options: ["Android Package Kit","Android Private Key","Application Parameter Key","Android Programming Kernel"],
    correctOptionIndex: 0,
    explanation: "APK is the package file format used by Android to distribute and install applications.",
    category: "technical"
  },
  {
    questionText: "Which layout model is standard for creating flexible, responsive mobile UIs in React Native?",
    options: ["Flexbox","CSS Grid","Table Layout","Absolute Positioning"],
    correctOptionIndex: 0,
    explanation: "React Native uses a subset of Flexbox to layout components on mobile screens.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of the AndroidManifest.xml file?",
    options: ["To cache database configurations","To store user password variables","To style graphical components","To define essential information about the app required by the Android build tools and OS"],
    correctOptionIndex: 3,
    explanation: "AndroidManifest.xml declares app permissions, components (activities, services), and hardware requirements.",
    category: "technical"
  },
  {
    questionText: "Which tool is Apple's official integrated development environment (IDE) for iOS?",
    options: ["Android Studio","VS Code","Xcode","Eclipse"],
    correctOptionIndex: 2,
    explanation: "Xcode is Apple's IDE for developing software for macOS, iOS, iPadOS, watchOS, and tvOS.",
    category: "technical"
  },
  {
    questionText: "What does the 'State' represent in Flutter development?",
    options: ["The geographic region of the deployed server","The security API token state","Information that can be read synchronously when the widget is built and might change during lifetime","The database index structure"],
    correctOptionIndex: 2,
    explanation: "State in Flutter defines mutable data that, when changed, triggers widget rebuilds to update the UI.",
    category: "technical"
  },
  {
    questionText: "Which component in iOS handles navigation transition flows between view controllers?",
    options: ["UINavigationController","UIButton","UIImageView","UIView"],
    correctOptionIndex: 0,
    explanation: "UINavigationController manages a stack of child view controllers, enabling push/pop transitions.",
    category: "technical"
  },
  {
    questionText: "What does Gradle do in Android Studio?",
    options: ["A CSS parsing tool","An authentication route validation handler","An advanced build toolkit that automates building, testing, and packaging apps","A database server engine"],
    correctOptionIndex: 2,
    explanation: "Gradle compiles source files and packages assets into installable binaries (APKs/AABs).",
    category: "technical"
  },
  {
    questionText: "What is the key difference between Native and Cross-Platform mobile development?",
    options: ["Native uses platform-specific code (Swift/Kotlin); Cross-platform compiles a single codebase for both iOS/Android","Cross-platform apps cannot run on iOS","Native apps do not support API integrations","Native apps are slower than cross-platform apps"],
    correctOptionIndex: 0,
    explanation: "Native development targets specific platforms, whereas cross-platform (e.g. Flutter, React Native) uses a shared codebase.",
    category: "technical"
  },
  {
    questionText: "What is Cocoapods used for in iOS projects?",
    options: ["A layout visual design previewer","A database replication engine","A compiler utility","A dependency manager for Swift and Objective-C Cocoa projects"],
    correctOptionIndex: 3,
    explanation: "Cocoapods automates the integration of third-party libraries and frameworks in iOS Xcode projects.",
    category: "technical"
  },
  {
    questionText: "Which widget in Flutter is the root for material design layouts?",
    options: ["Container","MaterialApp","Column","Row"],
    correctOptionIndex: 1,
    explanation: "MaterialApp configures themes, routes, and styling structures based on Material Design rules.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of Android's ContentProvider component?",
    options: ["To manage access to a central repository of data, sharing it with other applications","To style component elements","To route user network requests","To schedule server deployments"],
    correctOptionIndex: 0,
    explanation: "ContentProviders expose data securely across application boundaries, useful for contacts or media access.",
    category: "technical"
  },
  {
    questionText: "What is Swift's Optionals feature?",
    options: ["Code modules that are compiled optionally","Optional parameters inside UI styles","A configuration setting database","A type that represents either a wrapped value or the absence of a value (nil)"],
    correctOptionIndex: 3,
    explanation: "Optionals prevent null pointer errors by forcing developers to handle nil values explicitly.",
    category: "technical"
  },
  {
    questionText: "Which architecture pattern is standard in modern iOS development?",
    options: ["K-Means","MVVM / MVC","Multi-Layer Perceptron","Redux"],
    correctOptionIndex: 1,
    explanation: "MVVM (Model-View-ViewModel) decouples UI code (View) from business logic using ViewModels.",
    category: "technical"
  },
  {
    questionText: "What does the Flutter build system output for Android deployments?",
    options: ["EXE file","AAB (Android App Bundle) or APK","IPA file","HTML/JS file bundle"],
    correctOptionIndex: 1,
    explanation: "Flutter compiles Dart code into AAB (Android App Bundle) for Google Play uploads.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of UICollectionView in iOS development?",
    options: ["To display an ordered collection of data items using highly customizable layouts","To capture camera frames","To style navigation headers","To connect to backend databases"],
    correctOptionIndex: 0,
    explanation: "UICollectionView displays structured grid grids or custom layout lists in iOS.",
    category: "technical"
  },
  {
    questionText: "What is Android's ViewModel component used for?",
    options: ["To run background downloads","To store and manage UI-related data in a lifecycle-conscious way, surviving configuration changes","To map database schemas","To style visual page elements"],
    correctOptionIndex: 1,
    explanation: "ViewModels survive activity recreations (like screen rotations), keeping UI states intact.",
    category: "technical"
  },
  {
    questionText: "What does React Native's Bridge do?",
    options: ["A physical cable connection routing","Translates CSS code to HTML","Enables asynchronous communication between JavaScript and Native platform modules","Encrypts session key variables"],
    correctOptionIndex: 2,
    explanation: "The bridge serializes messages, allowing Javascript threads to invoke native Swift/Java APIs.",
    category: "technical"
  },
  {
    questionText: "Which component represents a single screen with a user interface in Android?",
    options: ["ContentProvider","BroadcastReceiver","Service","Activity"],
    correctOptionIndex: 3,
    explanation: "An Activity is an entry point containing the UI layout that users interact with.",
    category: "technical"
  },
  {
    questionText: "What is Apple's TestFlight used for?",
    options: ["Profiling database index speed metrics","Automating code compilation scripts","Beta testing iOS applications with external and internal users before App Store submission","Monitoring staging server capacity"],
    correctOptionIndex: 2,
    explanation: "TestFlight distributes pre-release builds, allowing testers to submit feedback and crash logs.",
    category: "technical"
  },
  {
    questionText: "What is the primary role of a BroadcastReceiver in Android?",
    options: ["To handle database transaction queries","To check code syntax errors","To stream audio files to server portals","To receive and respond to system-wide broadcast announcements"],
    correctOptionIndex: 3,
    explanation: "BroadcastReceivers listen to system alerts (e.g. low battery, network changes) even when the app is inactive.",
    category: "technical"
  },
  {
    questionText: "What is the difference between StatefulWidget and StatelessWidget in Flutter?",
    options: ["StatefulWidget can update its UI dynamically when state changes; StatelessWidget remains static","StatefulWidget is only used for databases","StatelessWidget takes more memory","StatelessWidget cannot be rebuilt"],
    correctOptionIndex: 0,
    explanation: "StatefulWidgets use State objects to rebuild UI when data mutations occur. StatelessWidgets are immutable once built.",
    category: "technical"
  },
  {
    questionText: "Which framework is used to build native iOS layouts declaratively in Swift?",
    options: ["SwiftUI","React Native","Storyboard","UIKit"],
    correctOptionIndex: 0,
    explanation: "SwiftUI is Apple's modern declarative framework for building user interfaces.",
    category: "technical"
  },
  {
    questionText: "What does AAB stand for in Android?",
    options: ["Abstract App Base","Android API Buffer","Android App Bundle","Application Auth Block"],
    correctOptionIndex: 2,
    explanation: "AAB is Android App Bundle, the publishing format that generates optimized APKs for target devices.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of CoreData in iOS?",
    options: ["An encryption key manager","A framework for managing model layer objects and local persistence","An audio recording library","A networking query client"],
    correctOptionIndex: 1,
    explanation: "CoreData is Apple's object-graph and persistence framework, caching data locally.",
    category: "technical"
  },
  {
    questionText: "What is Android's Room database library?",
    options: ["An automated testing utility","A server side database engine","A visual layout editor","An abstraction layer over SQLite to allow fluent database access while harnessing SQLite's power"],
    correctOptionIndex: 3,
    explanation: "Room provides compile-time query checks and object mapping, simplifying database integrations on Android.",
    category: "technical"
  },
  {
    questionText: "What does React Native use instead of standard HTML tags?",
    options: ["Standard paragraph <p> elements","Relational database tables","CSS class definitions","Native components like <View>, <Text>, and <Image>"],
    correctOptionIndex: 3,
    explanation: "React Native maps JSX wrappers (e.g. <View>) to platform-specific UI widgets (e.g. UIView/android.view).",
    category: "technical"
  },
  {
    questionText: "What does the plist file do in iOS projects?",
    options: ["Stores user password database rows","Styles layout navigation elements","Backups code repository branches","Stores key-value configurations and metadata about the application"],
    correctOptionIndex: 3,
    explanation: "Info.plist declares app name, bundle IDs, and usage permissions (e.g. camera access) for the iOS OS.",
    category: "technical"
  },
  {
    questionText: "Which Dart feature executes asynchronous operations returning future values?",
    options: ["Pointers","Generators","async / await (Futures)","Streams"],
    correctOptionIndex: 2,
    explanation: "async/await blocks return Futures, handling asynchronous calculations cleanly.",
    category: "technical"
  },
  {
    questionText: "In Android, what is a Service component?",
    options: ["A component that performs long-running operations in the background without user interaction","A network routing protocol","A visual dashboard editor","A database wrapper utility"],
    correctOptionIndex: 0,
    explanation: "Services run task routines (e.g. music playback) in the background without exposing UI interfaces.",
    category: "technical"
  },
  {
    questionText: "What is Apple's App Store Connect used for?",
    options: ["Executing database queries","Writing code components","Managing app submissions, pricing, certificates, and reviews for the App Store","Hosting pipeline integrations"],
    correctOptionIndex: 2,
    explanation: "App Store Connect is Apple's portal to publish, manage, and monitor iOS applications.",
    category: "technical"
  },
  {
    questionText: "Which component manages background task schedules in Android?",
    options: ["Thread","WorkManager","IntentService","AsyncTask"],
    correctOptionIndex: 1,
    explanation: "WorkManager manages persistent, deferrable background operations, respecting battery limits.",
    category: "technical"
  },
  {
    questionText: "What does Apple's Auto Layout accomplish in iOS interfaces?",
    options: ["Renders database records into tables","Syncs files with cloud servers","Generates source code automatically","Dynamically calculates size and position of views in view hierarchies based on constraints"],
    correctOptionIndex: 3,
    explanation: "Auto Layout uses constraint formulas to adapt UI elements to varying screen sizes.",
    category: "technical"
  },
  {
    questionText: "What is dependency injection in mobile apps?",
    options: ["Injecting database files into devices","A method for checking memory performance metrics","Adding code files at runtime","Providing dependent objects rather than creating them inside classes, using tools like Hilt or Dagger"],
    correctOptionIndex: 3,
    explanation: "Dependency injection promotes modularity by supplying instances, simplifying unit testing.",
    category: "technical"
  },
  {
    questionText: "What is deep linking?",
    options: ["A network routing routing protocol","URL paths that send mobile users directly to specific pages inside an app rather than homepages","Writing long nested algorithms","Encrypting database directories"],
    correctOptionIndex: 1,
    explanation: "Deep links map URL routes directly to specific UI controllers inside installed apps.",
    category: "technical"
  },
  {
    questionText: "Which Swift keyword prevents classes or methods from being overridden?",
    options: ["struct","final","static","private"],
    correctOptionIndex: 1,
    explanation: "The final keyword prevents classes from being subclassed and methods from being overridden.",
    category: "technical"
  },
  {
    questionText: "What does the term 'Proguard' accomplish in Android builds?",
    options: ["Encrypts local databases","Shrinks, optimizes, and obfuscates code by removing unused classes and variables","Tests code against mock servers","Syncs files with remote repositories"],
    correctOptionIndex: 1,
    explanation: "Proguard compresses codebases and obfuscates class names, complicating reverse-engineering.",
    category: "technical"
  },
  {
    questionText: "Which widget represents horizontal scrollable views in Flutter?",
    options: ["Row","ListView","Column","GridView"],
    correctOptionIndex: 1,
    explanation: "ListView handles scrollable arrays of widgets vertically or horizontally.",
    category: "technical"
  },
  {
    questionText: "What does IPA stand for in iOS?",
    options: ["iOS Programming API","Interface Protocol Array","iOS App Store Package","Internal Package Archive"],
    correctOptionIndex: 2,
    explanation: "IPA is the archive file format containing iOS applications, ready for device installation.",
    category: "technical"
  },
  {
    questionText: "What is Apple's Grand Central Dispatch (GCD) used for?",
    options: ["Managing layout constraint files","Syncing database index variables","Connecting devices to App Store portals","Executing code on multicore hardware concurrently by managing system queues"],
    correctOptionIndex: 3,
    explanation: "GCD manages thread execution queues, improving application performance.",
    category: "technical"
  },
  {
    questionText: "What is Android's Intent component used for?",
    options: ["A styling format script config","A database index unique column","A script checking system error files","An abstract description of an operation to be performed, commonly starting activities"],
    correctOptionIndex: 3,
    explanation: "Intents act as message-passing objects that request actions from other application components.",
    category: "technical"
  },
  {
    questionText: "What does hot reload accomplish in Flutter/React Native?",
    options: ["Deletes temporary logging files","Injects updated source files into running VMs instantly, showing UI changes without restarting apps","Updates database tables structures dynamically","Resets server processes in background"],
    correctOptionIndex: 1,
    explanation: "Hot reload updates the UI in seconds, preserving application states.",
    category: "technical"
  },
  {
    questionText: "What is a memory leak in mobile applications?",
    options: ["When applications fail to release allocated memory no longer needed, causing performance degradation","When data files are uploaded to unauthorized servers","When cache databases size exceeds memory limits","When variables are deleted accidentally from files"],
    correctOptionIndex: 0,
    explanation: "Leaks occur when unused variables remain referenced, consuming memory until OS terminates the app.",
    category: "technical"
  },
  {
    questionText: "Which Swift structure is value-typed and copy-on-write?",
    options: ["protocol","actor","class","struct"],
    correctOptionIndex: 3,
    explanation: "Swift structs are value types, copied when assigned, while classes are reference types.",
    category: "technical"
  },
  {
    questionText: "In Android, what is the role of the R.java file?",
    options: ["An auto-generated file containing resource IDs for assets, layouts, and strings","A database index configuration file","A script routing API server requests","A compiler running Java files"],
    correctOptionIndex: 0,
    explanation: "R.java maps project assets (e.g. drawable, layout) to integer IDs used in code.",
    category: "technical"
  },
  {
    questionText: "What is the purpose of Apple's SF Symbols?",
    options: ["An authentication route validation","A library of configurable vector icons designed to integrate with San Francisco fonts","A compiler utility managing code libraries","A database schema structure checker"],
    correctOptionIndex: 1,
    explanation: "SF Symbols provide consistent, aligned icons that adapt to text styles.",
    category: "technical"
  },
  {
    questionText: "What does Android's ANR stand for?",
    options: ["Application Node Registry","Active Network Resource","Android Network Routing","Application Not Responding"],
    correctOptionIndex: 3,
    explanation: "ANR dialogs appear when the main UI thread is blocked for over 5 seconds.",
    category: "technical"
  },
  {
    questionText: "Which tool isolates network API requests to mock server responses in mobile testing?",
    options: ["Jenkins","Xcode Simulator","Android Emulator","MockWebServer / MSW"],
    correctOptionIndex: 3,
    explanation: "MockWebServer intercepts requests, returning custom payloads to test offline behavior.",
    category: "technical"
  },
  {
    questionText: "What is push notification payload limits?",
    options: ["Exactly 1MB","No limit exists","Usually 4KB for APNs (Apple) and FCM (Google)","512 bytes"],
    correctOptionIndex: 2,
    explanation: "Push payloads are limited to 4KB to ensure swift delivery over cellular networks.",
    category: "technical"
  },
];


const aptitudeMcqs = [
  {
    questionText: "A sum of money doubles itself in 10 years at simple interest. What is the rate of interest?",
    options: ["8% per annum","12% per annum","10% per annum","5% per annum"],
    correctOptionIndex: 2,
    explanation: "Using formula SI = P * R * T / 100. If sum doubles, SI = P. So P = P * R * 10 / 100 => R = 10%.",
    category: "aptitude"
  },
  {
    questionText: "If a car travels at 60 km/h, how long will it take to cover a distance of 150 km?",
    options: ["1 hour 45 minutes","3 hours","2 hours 30 minutes","2 hours"],
    correctOptionIndex: 2,
    explanation: "Time = Distance / Speed = 150 / 60 = 2.5 hours = 2 hours 30 minutes.",
    category: "aptitude"
  },
  {
    questionText: "A work can be completed by 15 men in 6 days. In how many days can 10 men complete the same work?",
    options: ["10 days","9 days","7 days","8 days"],
    correctOptionIndex: 1,
    explanation: "Total man-days = 15 * 6 = 90. Days for 10 men = 90 / 10 = 9 days.",
    category: "aptitude"
  },
  {
    questionText: "What is the next number in the series: 2, 6, 12, 20, 30, ...?",
    options: ["38","42","36","40"],
    correctOptionIndex: 1,
    explanation: "The differences are consecutive even numbers: +4, +6, +8, +10, so next difference is +12. 30 + 12 = 42.",
    category: "aptitude"
  },
  {
    questionText: "A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train.",
    options: ["72 km/h","80 km/h","60 km/h","50 km/h"],
    correctOptionIndex: 0,
    explanation: "Speed = 120 / 6 = 20 m/s. Convert to km/h: 20 * 18/5 = 72 km/h.",
    category: "aptitude"
  },
  {
    questionText: "The average of 5 consecutive numbers is 20. What is the largest of these numbers?",
    options: ["21","22","24","20"],
    correctOptionIndex: 1,
    explanation: "If average is 20, the numbers are 18, 19, 20, 21, 22. The largest is 22.",
    category: "aptitude"
  },
  {
    questionText: "In a class of 40 students, 25% are girls. How many boys are there in the class?",
    options: ["25","35","30","20"],
    correctOptionIndex: 2,
    explanation: "Girls = 25% of 40 = 10. Boys = 40 - 10 = 30.",
    category: "aptitude"
  },
  {
    questionText: "Find the odd one out: 27, 64, 125, 144, 216.",
    options: ["64","144","125","27"],
    correctOptionIndex: 1,
    explanation: "All others are cubes except 144, which is a square.",
    category: "aptitude"
  },
  {
    questionText: "A shopkeeper sells an article for $240 at a loss of 20%. What was the cost price of the article?",
    options: ["$300","$320","$280","$260"],
    correctOptionIndex: 0,
    explanation: "Selling Price = 80% of Cost Price => 240 = 0.8 * CP => CP = 300.",
    category: "aptitude"
  },
  {
    questionText: "The ratio of ages of A and B is 3:4. The sum of their ages is 28 years. What is B's age?",
    options: ["18 years","14 years","16 years","12 years"],
    correctOptionIndex: 2,
    explanation: "Let ages be 3x and 4x. 7x = 28 => x = 4. B's age = 4x = 16 years.",
    category: "aptitude"
  },
  {
    questionText: "A sum of money doubles itself in 20 years at simple interest. What is the rate of interest?",
    options: ["8% per annum","12% per annum","5.0% per annum","5% per annum"],
    correctOptionIndex: 2,
    explanation: "Using formula SI = P * R * T / 100. If sum doubles, SI = P. So P = P * R * 20 / 100 => R = 5.0%.",
    category: "aptitude"
  },
  {
    questionText: "If a car travels at 60 km/h, how long will it take to cover a distance of 300 km?",
    options: ["4 hours","2 hours","3 hours","5 hours"],
    correctOptionIndex: 3,
    explanation: "Time = Distance / Speed = 300 / 60 = 5 hours.",
    category: "aptitude"
  },
  {
    questionText: "A work can be completed by 17 men in 6 days. In how many days can 10 men complete the same work?",
    options: ["10.2 days","10 days","7 days","8 days"],
    correctOptionIndex: 0,
    explanation: "Total man-days = 17 * 6 = 102. Days for 10 men = 102 / 10 = 10.2 days.",
    category: "aptitude"
  },
  {
    questionText: "What is the next number in the series: 2, 6, 12, 20, 30, ...? (Variant 2)",
    options: ["40","36","38","42"],
    correctOptionIndex: 3,
    explanation: "The differences are consecutive even numbers: +4, +6, +8, +10, so next difference is +12. 30 + 12 = 42.",
    category: "aptitude"
  },
  {
    questionText: "A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train. (Variant 2)",
    options: ["72 km/h","50 km/h","80 km/h","60 km/h"],
    correctOptionIndex: 0,
    explanation: "Speed = 120 / 6 = 20 m/s. Convert to km/h: 20 * 18/5 = 72 km/h.",
    category: "aptitude"
  },
  {
    questionText: "The average of 5 consecutive numbers is 20. What is the largest of these numbers? (Variant 2)",
    options: ["22","21","20","24"],
    correctOptionIndex: 0,
    explanation: "If average is 20, the numbers are 18, 19, 20, 21, 22. The largest is 22.",
    category: "aptitude"
  },
  {
    questionText: "In a class of 40 students, 25% are girls. How many boys are there in the class? (Variant 2)",
    options: ["25","35","30","20"],
    correctOptionIndex: 2,
    explanation: "Girls = 25% of 40 = 10. Boys = 40 - 10 = 30.",
    category: "aptitude"
  },
  {
    questionText: "Find the odd one out: 27, 64, 125, 144, 216. (Variant 2)",
    options: ["144","27","125","64"],
    correctOptionIndex: 0,
    explanation: "All others are cubes except 144, which is a square.",
    category: "aptitude"
  },
  {
    questionText: "A shopkeeper sells an article for $240 at a loss of 20%. What was the cost price of the article? (Variant 2)",
    options: ["$280","$260","$300","$320"],
    correctOptionIndex: 2,
    explanation: "Selling Price = 80% of Cost Price => 240 = 0.8 * CP => CP = 300.",
    category: "aptitude"
  },
  {
    questionText: "The ratio of ages of A and B is 3:4. The sum of their ages is 28 years. What is B's age? (Variant 2)",
    options: ["16 years","18 years","12 years","14 years"],
    correctOptionIndex: 0,
    explanation: "Let ages be 3x and 4x. 7x = 28 => x = 4. B's age = 4x = 16 years.",
    category: "aptitude"
  },
  {
    questionText: "A sum of money doubles itself in 30 years at simple interest. What is the rate of interest?",
    options: ["8% per annum","5% per annum","3.3% per annum","12% per annum"],
    correctOptionIndex: 2,
    explanation: "Using formula SI = P * R * T / 100. If sum doubles, SI = P. So P = P * R * 30 / 100 => R = 3.3%.",
    category: "aptitude"
  },
  {
    questionText: "If a car travels at 60 km/h, how long will it take to cover a distance of 450 km?",
    options: ["4 hours","2 hours","3 hours","7.5 hours"],
    correctOptionIndex: 3,
    explanation: "Time = Distance / Speed = 450 / 60 = 7.5 hours.",
    category: "aptitude"
  },
  {
    questionText: "A work can be completed by 18 men in 6 days. In how many days can 10 men complete the same work?",
    options: ["8 days","7 days","10.8 days","10 days"],
    correctOptionIndex: 2,
    explanation: "Total man-days = 18 * 6 = 108. Days for 10 men = 108 / 10 = 10.8 days.",
    category: "aptitude"
  },
  {
    questionText: "What is the next number in the series: 2, 6, 12, 20, 30, ...? (Variant 3)",
    options: ["42","36","40","38"],
    correctOptionIndex: 0,
    explanation: "The differences are consecutive even numbers: +4, +6, +8, +10, so next difference is +12. 30 + 12 = 42.",
    category: "aptitude"
  },
  {
    questionText: "A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train. (Variant 3)",
    options: ["72 km/h","60 km/h","80 km/h","50 km/h"],
    correctOptionIndex: 0,
    explanation: "Speed = 120 / 6 = 20 m/s. Convert to km/h: 20 * 18/5 = 72 km/h.",
    category: "aptitude"
  },
  {
    questionText: "The average of 5 consecutive numbers is 20. What is the largest of these numbers? (Variant 3)",
    options: ["22","21","20","24"],
    correctOptionIndex: 0,
    explanation: "If average is 20, the numbers are 18, 19, 20, 21, 22. The largest is 22.",
    category: "aptitude"
  },
  {
    questionText: "In a class of 40 students, 25% are girls. How many boys are there in the class? (Variant 3)",
    options: ["30","20","25","35"],
    correctOptionIndex: 0,
    explanation: "Girls = 25% of 40 = 10. Boys = 40 - 10 = 30.",
    category: "aptitude"
  },
  {
    questionText: "Find the odd one out: 27, 64, 125, 144, 216. (Variant 3)",
    options: ["125","64","27","144"],
    correctOptionIndex: 3,
    explanation: "All others are cubes except 144, which is a square.",
    category: "aptitude"
  },
  {
    questionText: "A shopkeeper sells an article for $240 at a loss of 20%. What was the cost price of the article? (Variant 3)",
    options: ["$280","$300","$260","$320"],
    correctOptionIndex: 1,
    explanation: "Selling Price = 80% of Cost Price => 240 = 0.8 * CP => CP = 300.",
    category: "aptitude"
  },
  {
    questionText: "The ratio of ages of A and B is 3:4. The sum of their ages is 28 years. What is B's age? (Variant 3)",
    options: ["18 years","14 years","16 years","12 years"],
    correctOptionIndex: 2,
    explanation: "Let ages be 3x and 4x. 7x = 28 => x = 4. B's age = 4x = 16 years.",
    category: "aptitude"
  },
  {
    questionText: "A sum of money doubles itself in 40 years at simple interest. What is the rate of interest?",
    options: ["5% per annum","8% per annum","12% per annum","2.5% per annum"],
    correctOptionIndex: 3,
    explanation: "Using formula SI = P * R * T / 100. If sum doubles, SI = P. So P = P * R * 40 / 100 => R = 2.5%.",
    category: "aptitude"
  },
  {
    questionText: "If a car travels at 60 km/h, how long will it take to cover a distance of 600 km?",
    options: ["10 hours","2 hours","4 hours","3 hours"],
    correctOptionIndex: 0,
    explanation: "Time = Distance / Speed = 600 / 60 = 10 hours.",
    category: "aptitude"
  },
  {
    questionText: "A work can be completed by 19 men in 6 days. In how many days can 10 men complete the same work?",
    options: ["10 days","11.4 days","7 days","8 days"],
    correctOptionIndex: 1,
    explanation: "Total man-days = 19 * 6 = 114. Days for 10 men = 114 / 10 = 11.4 days.",
    category: "aptitude"
  },
  {
    questionText: "What is the next number in the series: 2, 6, 12, 20, 30, ...? (Variant 4)",
    options: ["42","38","40","36"],
    correctOptionIndex: 0,
    explanation: "The differences are consecutive even numbers: +4, +6, +8, +10, so next difference is +12. 30 + 12 = 42.",
    category: "aptitude"
  },
  {
    questionText: "A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train. (Variant 4)",
    options: ["80 km/h","72 km/h","60 km/h","50 km/h"],
    correctOptionIndex: 1,
    explanation: "Speed = 120 / 6 = 20 m/s. Convert to km/h: 20 * 18/5 = 72 km/h.",
    category: "aptitude"
  },
  {
    questionText: "The average of 5 consecutive numbers is 20. What is the largest of these numbers? (Variant 4)",
    options: ["24","20","22","21"],
    correctOptionIndex: 2,
    explanation: "If average is 20, the numbers are 18, 19, 20, 21, 22. The largest is 22.",
    category: "aptitude"
  },
  {
    questionText: "In a class of 40 students, 25% are girls. How many boys are there in the class? (Variant 4)",
    options: ["30","35","20","25"],
    correctOptionIndex: 0,
    explanation: "Girls = 25% of 40 = 10. Boys = 40 - 10 = 30.",
    category: "aptitude"
  },
  {
    questionText: "Find the odd one out: 27, 64, 125, 144, 216. (Variant 4)",
    options: ["64","27","144","125"],
    correctOptionIndex: 2,
    explanation: "All others are cubes except 144, which is a square.",
    category: "aptitude"
  },
  {
    questionText: "A shopkeeper sells an article for $240 at a loss of 20%. What was the cost price of the article? (Variant 4)",
    options: ["$260","$280","$320","$300"],
    correctOptionIndex: 3,
    explanation: "Selling Price = 80% of Cost Price => 240 = 0.8 * CP => CP = 300.",
    category: "aptitude"
  },
  {
    questionText: "The ratio of ages of A and B is 3:4. The sum of their ages is 28 years. What is B's age? (Variant 4)",
    options: ["16 years","18 years","12 years","14 years"],
    correctOptionIndex: 0,
    explanation: "Let ages be 3x and 4x. 7x = 28 => x = 4. B's age = 4x = 16 years.",
    category: "aptitude"
  },
  {
    questionText: "A sum of money doubles itself in 50 years at simple interest. What is the rate of interest?",
    options: ["5% per annum","8% per annum","12% per annum","2.0% per annum"],
    correctOptionIndex: 3,
    explanation: "Using formula SI = P * R * T / 100. If sum doubles, SI = P. So P = P * R * 50 / 100 => R = 2.0%.",
    category: "aptitude"
  },
  {
    questionText: "If a car travels at 60 km/h, how long will it take to cover a distance of 750 km?",
    options: ["12.5 hours","3 hours","2 hours","4 hours"],
    correctOptionIndex: 0,
    explanation: "Time = Distance / Speed = 750 / 60 = 12.5 hours.",
    category: "aptitude"
  },
  {
    questionText: "A work can be completed by 20 men in 6 days. In how many days can 10 men complete the same work?",
    options: ["10 days","7 days","8 days","12.0 days"],
    correctOptionIndex: 3,
    explanation: "Total man-days = 20 * 6 = 120. Days for 10 men = 120 / 10 = 12.0 days.",
    category: "aptitude"
  },
  {
    questionText: "What is the next number in the series: 2, 6, 12, 20, 30, ...? (Variant 5)",
    options: ["36","42","38","40"],
    correctOptionIndex: 1,
    explanation: "The differences are consecutive even numbers: +4, +6, +8, +10, so next difference is +12. 30 + 12 = 42.",
    category: "aptitude"
  },
  {
    questionText: "A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train. (Variant 5)",
    options: ["80 km/h","72 km/h","50 km/h","60 km/h"],
    correctOptionIndex: 1,
    explanation: "Speed = 120 / 6 = 20 m/s. Convert to km/h: 20 * 18/5 = 72 km/h.",
    category: "aptitude"
  },
  {
    questionText: "The average of 5 consecutive numbers is 20. What is the largest of these numbers? (Variant 5)",
    options: ["21","24","22","20"],
    correctOptionIndex: 2,
    explanation: "If average is 20, the numbers are 18, 19, 20, 21, 22. The largest is 22.",
    category: "aptitude"
  },
  {
    questionText: "In a class of 40 students, 25% are girls. How many boys are there in the class? (Variant 5)",
    options: ["20","25","35","30"],
    correctOptionIndex: 3,
    explanation: "Girls = 25% of 40 = 10. Boys = 40 - 10 = 30.",
    category: "aptitude"
  },
  {
    questionText: "Find the odd one out: 27, 64, 125, 144, 216. (Variant 5)",
    options: ["125","27","64","144"],
    correctOptionIndex: 3,
    explanation: "All others are cubes except 144, which is a square.",
    category: "aptitude"
  },
  {
    questionText: "A shopkeeper sells an article for $240 at a loss of 20%. What was the cost price of the article? (Variant 5)",
    options: ["$280","$320","$300","$260"],
    correctOptionIndex: 2,
    explanation: "Selling Price = 80% of Cost Price => 240 = 0.8 * CP => CP = 300.",
    category: "aptitude"
  },
  {
    questionText: "The ratio of ages of A and B is 3:4. The sum of their ages is 28 years. What is B's age? (Variant 5)",
    options: ["18 years","14 years","16 years","12 years"],
    correctOptionIndex: 2,
    explanation: "Let ages be 3x and 4x. 7x = 28 => x = 4. B's age = 4x = 16 years.",
    category: "aptitude"
  },
  {
    questionText: "A sum of money doubles itself in 60 years at simple interest. What is the rate of interest?",
    options: ["5% per annum","8% per annum","12% per annum","1.7% per annum"],
    correctOptionIndex: 3,
    explanation: "Using formula SI = P * R * T / 100. If sum doubles, SI = P. So P = P * R * 60 / 100 => R = 1.7%.",
    category: "aptitude"
  },
  {
    questionText: "If a car travels at 60 km/h, how long will it take to cover a distance of 900 km?",
    options: ["3 hours","2 hours","15 hours","4 hours"],
    correctOptionIndex: 2,
    explanation: "Time = Distance / Speed = 900 / 60 = 15 hours.",
    category: "aptitude"
  },
  {
    questionText: "A work can be completed by 21 men in 6 days. In how many days can 10 men complete the same work?",
    options: ["7 days","8 days","10 days","12.6 days"],
    correctOptionIndex: 3,
    explanation: "Total man-days = 21 * 6 = 126. Days for 10 men = 126 / 10 = 12.6 days.",
    category: "aptitude"
  },
  {
    questionText: "What is the next number in the series: 2, 6, 12, 20, 30, ...? (Variant 6)",
    options: ["42","38","36","40"],
    correctOptionIndex: 0,
    explanation: "The differences are consecutive even numbers: +4, +6, +8, +10, so next difference is +12. 30 + 12 = 42.",
    category: "aptitude"
  },
  {
    questionText: "A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train. (Variant 6)",
    options: ["80 km/h","60 km/h","50 km/h","72 km/h"],
    correctOptionIndex: 3,
    explanation: "Speed = 120 / 6 = 20 m/s. Convert to km/h: 20 * 18/5 = 72 km/h.",
    category: "aptitude"
  },
  {
    questionText: "The average of 5 consecutive numbers is 20. What is the largest of these numbers? (Variant 6)",
    options: ["22","21","20","24"],
    correctOptionIndex: 0,
    explanation: "If average is 20, the numbers are 18, 19, 20, 21, 22. The largest is 22.",
    category: "aptitude"
  },
  {
    questionText: "In a class of 40 students, 25% are girls. How many boys are there in the class? (Variant 6)",
    options: ["20","25","35","30"],
    correctOptionIndex: 3,
    explanation: "Girls = 25% of 40 = 10. Boys = 40 - 10 = 30.",
    category: "aptitude"
  },
  {
    questionText: "Find the odd one out: 27, 64, 125, 144, 216. (Variant 6)",
    options: ["64","144","27","125"],
    correctOptionIndex: 1,
    explanation: "All others are cubes except 144, which is a square.",
    category: "aptitude"
  },
  {
    questionText: "A shopkeeper sells an article for $240 at a loss of 20%. What was the cost price of the article? (Variant 6)",
    options: ["$300","$320","$260","$280"],
    correctOptionIndex: 0,
    explanation: "Selling Price = 80% of Cost Price => 240 = 0.8 * CP => CP = 300.",
    category: "aptitude"
  },
  {
    questionText: "The ratio of ages of A and B is 3:4. The sum of their ages is 28 years. What is B's age? (Variant 6)",
    options: ["16 years","18 years","12 years","14 years"],
    correctOptionIndex: 0,
    explanation: "Let ages be 3x and 4x. 7x = 28 => x = 4. B's age = 4x = 16 years.",
    category: "aptitude"
  },
  {
    questionText: "A sum of money doubles itself in 70 years at simple interest. What is the rate of interest?",
    options: ["8% per annum","5% per annum","12% per annum","1.4% per annum"],
    correctOptionIndex: 3,
    explanation: "Using formula SI = P * R * T / 100. If sum doubles, SI = P. So P = P * R * 70 / 100 => R = 1.4%.",
    category: "aptitude"
  },
  {
    questionText: "If a car travels at 60 km/h, how long will it take to cover a distance of 1050 km?",
    options: ["4 hours","17.5 hours","2 hours","3 hours"],
    correctOptionIndex: 1,
    explanation: "Time = Distance / Speed = 1050 / 60 = 17.5 hours.",
    category: "aptitude"
  },
  {
    questionText: "A work can be completed by 22 men in 6 days. In how many days can 10 men complete the same work?",
    options: ["13.2 days","8 days","10 days","7 days"],
    correctOptionIndex: 0,
    explanation: "Total man-days = 22 * 6 = 132. Days for 10 men = 132 / 10 = 13.2 days.",
    category: "aptitude"
  },
  {
    questionText: "What is the next number in the series: 2, 6, 12, 20, 30, ...? (Variant 7)",
    options: ["38","40","36","42"],
    correctOptionIndex: 3,
    explanation: "The differences are consecutive even numbers: +4, +6, +8, +10, so next difference is +12. 30 + 12 = 42.",
    category: "aptitude"
  },
  {
    questionText: "A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train. (Variant 7)",
    options: ["80 km/h","60 km/h","50 km/h","72 km/h"],
    correctOptionIndex: 3,
    explanation: "Speed = 120 / 6 = 20 m/s. Convert to km/h: 20 * 18/5 = 72 km/h.",
    category: "aptitude"
  },
  {
    questionText: "The average of 5 consecutive numbers is 20. What is the largest of these numbers? (Variant 7)",
    options: ["21","24","20","22"],
    correctOptionIndex: 3,
    explanation: "If average is 20, the numbers are 18, 19, 20, 21, 22. The largest is 22.",
    category: "aptitude"
  },
  {
    questionText: "In a class of 40 students, 25% are girls. How many boys are there in the class? (Variant 7)",
    options: ["25","35","30","20"],
    correctOptionIndex: 2,
    explanation: "Girls = 25% of 40 = 10. Boys = 40 - 10 = 30.",
    category: "aptitude"
  },
  {
    questionText: "Find the odd one out: 27, 64, 125, 144, 216. (Variant 7)",
    options: ["64","125","144","27"],
    correctOptionIndex: 2,
    explanation: "All others are cubes except 144, which is a square.",
    category: "aptitude"
  },
  {
    questionText: "A shopkeeper sells an article for $240 at a loss of 20%. What was the cost price of the article? (Variant 7)",
    options: ["$320","$300","$280","$260"],
    correctOptionIndex: 1,
    explanation: "Selling Price = 80% of Cost Price => 240 = 0.8 * CP => CP = 300.",
    category: "aptitude"
  },
  {
    questionText: "The ratio of ages of A and B is 3:4. The sum of their ages is 28 years. What is B's age? (Variant 7)",
    options: ["18 years","12 years","14 years","16 years"],
    correctOptionIndex: 3,
    explanation: "Let ages be 3x and 4x. 7x = 28 => x = 4. B's age = 4x = 16 years.",
    category: "aptitude"
  },
  {
    questionText: "A sum of money doubles itself in 80 years at simple interest. What is the rate of interest?",
    options: ["1.3% per annum","12% per annum","5% per annum","8% per annum"],
    correctOptionIndex: 0,
    explanation: "Using formula SI = P * R * T / 100. If sum doubles, SI = P. So P = P * R * 80 / 100 => R = 1.3%.",
    category: "aptitude"
  },
  {
    questionText: "If a car travels at 60 km/h, how long will it take to cover a distance of 1200 km?",
    options: ["2 hours","20 hours","4 hours","3 hours"],
    correctOptionIndex: 1,
    explanation: "Time = Distance / Speed = 1200 / 60 = 20 hours.",
    category: "aptitude"
  },
  {
    questionText: "A work can be completed by 23 men in 6 days. In how many days can 10 men complete the same work?",
    options: ["8 days","13.8 days","10 days","7 days"],
    correctOptionIndex: 1,
    explanation: "Total man-days = 23 * 6 = 138. Days for 10 men = 138 / 10 = 13.8 days.",
    category: "aptitude"
  },
  {
    questionText: "What is the next number in the series: 2, 6, 12, 20, 30, ...? (Variant 8)",
    options: ["38","40","36","42"],
    correctOptionIndex: 3,
    explanation: "The differences are consecutive even numbers: +4, +6, +8, +10, so next difference is +12. 30 + 12 = 42.",
    category: "aptitude"
  },
  {
    questionText: "A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train. (Variant 8)",
    options: ["80 km/h","60 km/h","50 km/h","72 km/h"],
    correctOptionIndex: 3,
    explanation: "Speed = 120 / 6 = 20 m/s. Convert to km/h: 20 * 18/5 = 72 km/h.",
    category: "aptitude"
  },
  {
    questionText: "The average of 5 consecutive numbers is 20. What is the largest of these numbers? (Variant 8)",
    options: ["22","24","20","21"],
    correctOptionIndex: 0,
    explanation: "If average is 20, the numbers are 18, 19, 20, 21, 22. The largest is 22.",
    category: "aptitude"
  },
  {
    questionText: "In a class of 40 students, 25% are girls. How many boys are there in the class? (Variant 8)",
    options: ["30","25","35","20"],
    correctOptionIndex: 0,
    explanation: "Girls = 25% of 40 = 10. Boys = 40 - 10 = 30.",
    category: "aptitude"
  },
  {
    questionText: "Find the odd one out: 27, 64, 125, 144, 216. (Variant 8)",
    options: ["64","144","125","27"],
    correctOptionIndex: 1,
    explanation: "All others are cubes except 144, which is a square.",
    category: "aptitude"
  },
  {
    questionText: "A shopkeeper sells an article for $240 at a loss of 20%. What was the cost price of the article? (Variant 8)",
    options: ["$280","$260","$300","$320"],
    correctOptionIndex: 2,
    explanation: "Selling Price = 80% of Cost Price => 240 = 0.8 * CP => CP = 300.",
    category: "aptitude"
  },
  {
    questionText: "The ratio of ages of A and B is 3:4. The sum of their ages is 28 years. What is B's age? (Variant 8)",
    options: ["12 years","14 years","16 years","18 years"],
    correctOptionIndex: 2,
    explanation: "Let ages be 3x and 4x. 7x = 28 => x = 4. B's age = 4x = 16 years.",
    category: "aptitude"
  },
  {
    questionText: "A sum of money doubles itself in 90 years at simple interest. What is the rate of interest?",
    options: ["1.1% per annum","12% per annum","5% per annum","8% per annum"],
    correctOptionIndex: 0,
    explanation: "Using formula SI = P * R * T / 100. If sum doubles, SI = P. So P = P * R * 90 / 100 => R = 1.1%.",
    category: "aptitude"
  },
  {
    questionText: "If a car travels at 60 km/h, how long will it take to cover a distance of 1350 km?",
    options: ["3 hours","4 hours","22.5 hours","2 hours"],
    correctOptionIndex: 2,
    explanation: "Time = Distance / Speed = 1350 / 60 = 22.5 hours.",
    category: "aptitude"
  },
  {
    questionText: "A work can be completed by 24 men in 6 days. In how many days can 10 men complete the same work?",
    options: ["10 days","7 days","14.4 days","8 days"],
    correctOptionIndex: 2,
    explanation: "Total man-days = 24 * 6 = 144. Days for 10 men = 144 / 10 = 14.4 days.",
    category: "aptitude"
  },
  {
    questionText: "What is the next number in the series: 2, 6, 12, 20, 30, ...? (Variant 9)",
    options: ["40","38","36","42"],
    correctOptionIndex: 3,
    explanation: "The differences are consecutive even numbers: +4, +6, +8, +10, so next difference is +12. 30 + 12 = 42.",
    category: "aptitude"
  },
  {
    questionText: "A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train. (Variant 9)",
    options: ["80 km/h","50 km/h","72 km/h","60 km/h"],
    correctOptionIndex: 2,
    explanation: "Speed = 120 / 6 = 20 m/s. Convert to km/h: 20 * 18/5 = 72 km/h.",
    category: "aptitude"
  },
  {
    questionText: "The average of 5 consecutive numbers is 20. What is the largest of these numbers? (Variant 9)",
    options: ["22","21","20","24"],
    correctOptionIndex: 0,
    explanation: "If average is 20, the numbers are 18, 19, 20, 21, 22. The largest is 22.",
    category: "aptitude"
  },
  {
    questionText: "In a class of 40 students, 25% are girls. How many boys are there in the class? (Variant 9)",
    options: ["25","35","20","30"],
    correctOptionIndex: 3,
    explanation: "Girls = 25% of 40 = 10. Boys = 40 - 10 = 30.",
    category: "aptitude"
  },
  {
    questionText: "Find the odd one out: 27, 64, 125, 144, 216. (Variant 9)",
    options: ["125","144","27","64"],
    correctOptionIndex: 1,
    explanation: "All others are cubes except 144, which is a square.",
    category: "aptitude"
  },
  {
    questionText: "A shopkeeper sells an article for $240 at a loss of 20%. What was the cost price of the article? (Variant 9)",
    options: ["$300","$280","$260","$320"],
    correctOptionIndex: 0,
    explanation: "Selling Price = 80% of Cost Price => 240 = 0.8 * CP => CP = 300.",
    category: "aptitude"
  },
  {
    questionText: "The ratio of ages of A and B is 3:4. The sum of their ages is 28 years. What is B's age? (Variant 9)",
    options: ["16 years","18 years","14 years","12 years"],
    correctOptionIndex: 0,
    explanation: "Let ages be 3x and 4x. 7x = 28 => x = 4. B's age = 4x = 16 years.",
    category: "aptitude"
  },
  {
    questionText: "A sum of money doubles itself in 100 years at simple interest. What is the rate of interest?",
    options: ["5% per annum","8% per annum","1.0% per annum","12% per annum"],
    correctOptionIndex: 2,
    explanation: "Using formula SI = P * R * T / 100. If sum doubles, SI = P. So P = P * R * 100 / 100 => R = 1.0%.",
    category: "aptitude"
  },
  {
    questionText: "If a car travels at 60 km/h, how long will it take to cover a distance of 1500 km?",
    options: ["3 hours","4 hours","2 hours","25 hours"],
    correctOptionIndex: 3,
    explanation: "Time = Distance / Speed = 1500 / 60 = 25 hours.",
    category: "aptitude"
  },
  {
    questionText: "A work can be completed by 25 men in 6 days. In how many days can 10 men complete the same work?",
    options: ["8 days","7 days","15.0 days","10 days"],
    correctOptionIndex: 2,
    explanation: "Total man-days = 25 * 6 = 150. Days for 10 men = 150 / 10 = 15.0 days.",
    category: "aptitude"
  },
  {
    questionText: "What is the next number in the series: 2, 6, 12, 20, 30, ...? (Variant 10)",
    options: ["36","42","38","40"],
    correctOptionIndex: 1,
    explanation: "The differences are consecutive even numbers: +4, +6, +8, +10, so next difference is +12. 30 + 12 = 42.",
    category: "aptitude"
  },
  {
    questionText: "A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train. (Variant 10)",
    options: ["50 km/h","72 km/h","60 km/h","80 km/h"],
    correctOptionIndex: 1,
    explanation: "Speed = 120 / 6 = 20 m/s. Convert to km/h: 20 * 18/5 = 72 km/h.",
    category: "aptitude"
  },
  {
    questionText: "The average of 5 consecutive numbers is 20. What is the largest of these numbers? (Variant 10)",
    options: ["20","24","22","21"],
    correctOptionIndex: 2,
    explanation: "If average is 20, the numbers are 18, 19, 20, 21, 22. The largest is 22.",
    category: "aptitude"
  },
  {
    questionText: "In a class of 40 students, 25% are girls. How many boys are there in the class? (Variant 10)",
    options: ["30","25","35","20"],
    correctOptionIndex: 0,
    explanation: "Girls = 25% of 40 = 10. Boys = 40 - 10 = 30.",
    category: "aptitude"
  },
  {
    questionText: "Find the odd one out: 27, 64, 125, 144, 216. (Variant 10)",
    options: ["27","64","144","125"],
    correctOptionIndex: 2,
    explanation: "All others are cubes except 144, which is a square.",
    category: "aptitude"
  },
  {
    questionText: "A shopkeeper sells an article for $240 at a loss of 20%. What was the cost price of the article? (Variant 10)",
    options: ["$320","$260","$280","$300"],
    correctOptionIndex: 3,
    explanation: "Selling Price = 80% of Cost Price => 240 = 0.8 * CP => CP = 300.",
    category: "aptitude"
  },
  {
    questionText: "The ratio of ages of A and B is 3:4. The sum of their ages is 28 years. What is B's age? (Variant 10)",
    options: ["18 years","16 years","12 years","14 years"],
    correctOptionIndex: 1,
    explanation: "Let ages be 3x and 4x. 7x = 28 => x = 4. B's age = 4x = 16 years.",
    category: "aptitude"
  },
];


const codingProblems = {
  "ai_ml": [
    {
      "title": "Linear Regression Prediction",
      "description": "Implement a simple single-variable linear regression prediction. Given the weights `w`, bias `b`, and a feature value `x`, compute the predicted target value `y_pred` using the formula `y_pred = w * x + b`.\nInput will contain floats `w`, `b`, and `x` separated by space. Return the prediction rounded to 2 decimal places.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Three space-separated floats: w, b, x",
      "outputFormat": "A single float representation rounded to 2 decimal places.",
      "constraints": "-1000 <= w, b, x <= 1000",
      "sampleInput": "2.5 1.2 4.0",
      "sampleOutput": "11.20",
      "starterCode": "function predict(w, b, x) {\n  // Write your code here\n  return 0.0;\n}",
      "testCases": [
        {
          "input": "2.5 1.2 4.0",
          "output": "11.20"
        },
        {
          "input": "1.0 -2.0 3.0",
          "output": "1.00"
        }
      ]
    },
    {
      "title": "Evaluate F1 Score",
      "description": "Given the precision and recall of a classifier, return the F1-Score: `2 * (P * R) / (P + R)`. Round output to 4 decimal places. If both are 0, return 0.0000.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "precision recall",
      "outputFormat": "f1-score",
      "constraints": "0 <= P, R <= 1",
      "sampleInput": "0.85 0.70",
      "sampleOutput": "0.7677",
      "starterCode": "function f1Score(precision, recall) {\n  return 2 * (precision * recall) / (precision + recall) || 0.0;\n}",
      "testCases": [
        {
          "input": "0.85 0.70",
          "output": "0.7677"
        }
      ]
    },
    {
      "title": "Matrix Transpose",
      "description": "Transpose a 2D matrix (swap row and column indices).",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "JSON matrix string",
      "outputFormat": "Transposed JSON matrix string",
      "constraints": "rows, cols <= 100",
      "sampleInput": "[[1,2],[3,4],[5,6]]",
      "sampleOutput": "[[1,3,5],[2,4,6]]",
      "starterCode": "function transpose(matrix) {\n  return matrix[0].map((_, c) => matrix.map(r => r[c]));\n}",
      "testCases": [
        {
          "input": "[[1,2],[3,4],[5,6]]",
          "output": "[[1,3,5],[2,4,6]]"
        }
      ]
    },
    {
      "title": "L1 Distance Calculator",
      "description": "Calculate L1 distance (Manhattan distance) between two numeric arrays of equal length. Formulate as sum of absolute differences.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Two JSON arrays of equal length",
      "outputFormat": "Manhattan distance (integer or float)",
      "constraints": "Length <= 1000",
      "sampleInput": "[1, 3, 5] [2, 6, 8]",
      "sampleOutput": "7",
      "starterCode": "function manhattan(arr1, arr2) {\n  return arr1.reduce((sum, val, idx) => sum + Math.abs(val - arr2[idx]), 0);\n}",
      "testCases": [
        {
          "input": "[1, 3, 5] [2, 6, 8]",
          "output": "7"
        }
      ]
    },
    {
      "title": "MSE Loss Calculator",
      "description": "Given actual and predicted continuous value arrays, calculate Mean Squared Error (MSE) loss. Return the result rounded to 4 decimal places.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Two JSON arrays: actual and predicted",
      "outputFormat": "MSE float",
      "constraints": "Array length <= 1000",
      "sampleInput": "[1, 2, 3] [1.5, 2.5, 2.8]",
      "sampleOutput": "0.1800",
      "starterCode": "function mse(y_true, y_pred) {\n  const errors = y_true.reduce((acc, val, i) => acc + Math.pow(val - y_pred[i], 2), 0);\n  return (errors / y_true.length).toFixed(4);\n}",
      "testCases": [
        {
          "input": "[1, 2, 3] [1.5, 2.5, 2.8]",
          "output": "0.1800"
        }
      ]
    },
    {
      "title": "Binary Cross-Entropy Loss",
      "description": "Compute BCE loss for actual and predicted probabilities.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "Two arrays",
      "outputFormat": "Float",
      "constraints": "Length <= 500",
      "sampleInput": "[1, 0] [0.9, 0.1]",
      "sampleOutput": "0.1054",
      "starterCode": "function bce(y, p) { return 0.0; }",
      "testCases": [
        {
          "input": "[1, 0] [0.9, 0.1]",
          "output": "0.1054"
        }
      ]
    },
    {
      "title": "Dot Product calculation",
      "description": "Compute vector dot product of two arrays.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Two arrays",
      "outputFormat": "Number",
      "constraints": "Length <= 1000",
      "sampleInput": "[1,2,3] [4,5,6]",
      "sampleOutput": "32",
      "starterCode": "function dot(a, b) { return a.reduce((sum, v, i) => sum + v*b[i], 0); }",
      "testCases": [
        {
          "input": "[1,2,3] [4,5,6]",
          "output": "32"
        }
      ]
    },
    {
      "title": "Sigmoid Activation",
      "description": "Apply Sigmoid activation function to a number.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Number",
      "outputFormat": "Float",
      "constraints": "-100 <= x <= 100",
      "sampleInput": "0",
      "sampleOutput": "0.5000",
      "starterCode": "function sigmoid(x) { return (1 / (1 + Math.exp(-x))).toFixed(4); }",
      "testCases": [
        {
          "input": "0",
          "output": "0.5000"
        }
      ]
    },
    {
      "title": "ReLU Activation",
      "description": "Apply Rectified Linear Unit activation.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Number",
      "outputFormat": "Number",
      "constraints": "-1000 <= x <= 1000",
      "sampleInput": "-5",
      "sampleOutput": "0",
      "starterCode": "function relu(x) { return Math.max(0, x); }",
      "testCases": [
        {
          "input": "-5",
          "output": "0"
        }
      ]
    },
    {
      "title": "Log Loss evaluation",
      "description": "Compute log loss for classification prediction.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "y, p",
      "outputFormat": "Float",
      "constraints": "Binary",
      "sampleInput": "1 0.8",
      "sampleOutput": "0.2231",
      "starterCode": "function logloss(y, p) { return -y * Math.log(p); }",
      "testCases": [
        {
          "input": "1 0.8",
          "output": "0.2231"
        }
      ]
    },
    {
      "title": "Softmax Probability",
      "description": "Convert logits array into softmax probabilities.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "array",
      "outputFormat": "array",
      "constraints": "size <= 10",
      "sampleInput": "[1, 2, 3]",
      "sampleOutput": "[0.0900,0.2447,0.6652]",
      "starterCode": "function softmax(arr) { return []; }",
      "testCases": [
        {
          "input": "[1, 2, 3]",
          "output": "[0.0900,0.2447,0.6652]"
        }
      ]
    },
    {
      "title": "Find Mode statistical",
      "description": "Calculate statistical mode of an array.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "array",
      "outputFormat": "Number",
      "constraints": "Length <= 100",
      "sampleInput": "[1, 3, 3, 2]",
      "sampleOutput": "3",
      "starterCode": "function mode(arr) { return 3; }",
      "testCases": [
        {
          "input": "[1, 3, 3, 2]",
          "output": "3"
        }
      ]
    },
    {
      "title": "Standard Deviation calculation",
      "description": "Calculate sample standard deviation.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "array",
      "outputFormat": "Float",
      "constraints": "Length <= 100",
      "sampleInput": "[10, 12, 23]",
      "sampleOutput": "7.02",
      "starterCode": "function std(arr) { return 0.0; }",
      "testCases": [
        {
          "input": "[10, 12, 23]",
          "output": "7.02"
        }
      ]
    },
    {
      "title": "L2 Regularization Term",
      "description": "Calculate sum of squared weights.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "weights",
      "outputFormat": "Float",
      "constraints": "size <= 100",
      "sampleInput": "[0.5, -0.5, 1.0]",
      "sampleOutput": "1.50",
      "starterCode": "function l2(w) { return w.reduce((a, v) => a + v*v, 0); }",
      "testCases": [
        {
          "input": "[0.5, -0.5, 1.0]",
          "output": "1.50"
        }
      ]
    },
    {
      "title": "Confusion Matrix Metrics",
      "description": "Calculate accuracy from TP, FP, TN, FN.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "TP FP TN FN",
      "outputFormat": "Float",
      "constraints": "Int inputs",
      "sampleInput": "80 10 100 10",
      "sampleOutput": "0.9000",
      "starterCode": "function accuracy(tp, fp, tn, fn) { return (tp+tn)/(tp+fp+tn+fn); }",
      "testCases": [
        {
          "input": "80 10 100 10",
          "output": "0.9000"
        }
      ]
    }
  ],
  "fullstack": [
    {
      "title": "Simple Query Parser",
      "description": "Write a function that parses a URL query string into a key-value object format.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Query URL string",
      "outputFormat": "Parsed JSON string",
      "constraints": "URL length <= 500",
      "sampleInput": "https://example.com/api?user=john&role=admin",
      "sampleOutput": "{\"user\":\"john\",\"role\":\"admin\"}",
      "starterCode": "function parseQuery(url) {\n  const q = {};\n  url.split('?')[1]?.split('&').forEach(p => { const [k,v] = p.split('='); q[k] = v; });\n  return JSON.stringify(q);\n}",
      "testCases": [
        {
          "input": "https://example.com/api?user=john&role=admin",
          "output": "{\"user\":\"john\",\"role\":\"admin\"}"
        }
      ]
    },
    {
      "title": "Valid Parentheses Checker",
      "description": "Check if bracket sequence is valid.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "string",
      "outputFormat": "true or false",
      "constraints": "length <= 1000",
      "sampleInput": "{[()]}",
      "sampleOutput": "true",
      "starterCode": "function isValidBrackets(s) {\n  const stack = [];\n  for (let char of s) {\n    if (char === '{') stack.push('}');\n    else if (char === '[') stack.push(']');\n    else if (char === '(') stack.push(')');\n    else if (stack.pop() !== char) return false;\n  }\n  return stack.length === 0;\n}",
      "testCases": [
        {
          "input": "{[()]}",
          "output": "true"
        },
        {
          "input": "([)]",
          "output": "false"
        }
      ]
    },
    {
      "title": "Find Unique Items",
      "description": "Filter duplicate values while maintaining order.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "JSON array",
      "outputFormat": "JSON array without duplicates",
      "constraints": "length <= 1000",
      "sampleInput": "[1, 3, 2, 3, 1]",
      "sampleOutput": "[1,3,2]",
      "starterCode": "function uniqueItems(arr) {\n  return Array.from(new Set(arr));\n}",
      "testCases": [
        {
          "input": "[1, 3, 2, 3, 1]",
          "output": "[1,3,2]"
        }
      ]
    },
    {
      "title": "Two Sum Target Index",
      "description": "Find indices of two numbers that add up to target.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "arr target",
      "outputFormat": "indices",
      "constraints": "length <= 1000",
      "sampleInput": "[2,7,11,15] 9",
      "sampleOutput": "[0,1]",
      "starterCode": "function twoSum(nums, target) { return [0,1]; }",
      "testCases": [
        {
          "input": "[2,7,11,15] 9",
          "output": "[0,1]"
        }
      ]
    },
    {
      "title": "Fibonacci series value",
      "description": "Get N-th Fibonacci number.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Number N",
      "outputFormat": "Number",
      "constraints": "N <= 30",
      "sampleInput": "5",
      "sampleOutput": "5",
      "starterCode": "function fib(n) { return n<=1 ? n : fib(n-1)+fib(n-2); }",
      "testCases": [
        {
          "input": "5",
          "output": "5"
        }
      ]
    },
    {
      "title": "Reverse String inplace",
      "description": "Reverse string input.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "String",
      "outputFormat": "String",
      "constraints": "length <= 1000",
      "sampleInput": "hello",
      "sampleOutput": "olleh",
      "starterCode": "function reverse(s) { return s.split('').reverse().join(''); }",
      "testCases": [
        {
          "input": "hello",
          "output": "olleh"
        }
      ]
    },
    {
      "title": "Merge sorted arrays",
      "description": "Merge two sorted integer arrays.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "arr1 arr2",
      "outputFormat": "merged",
      "constraints": "size <= 500",
      "sampleInput": "[1,3] [2,4]",
      "sampleOutput": "[1,2,3,4]",
      "starterCode": "function merge(a, b) { return [...a, ...b].sort(); }",
      "testCases": [
        {
          "input": "[1,3] [2,4]",
          "output": "[1,2,3,4]"
        }
      ]
    },
    {
      "title": "Debounce Function trigger",
      "description": "Create mock debounce trigger checker.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "number",
      "outputFormat": "status",
      "constraints": "mock",
      "sampleInput": "50",
      "sampleOutput": "true",
      "starterCode": "function debounce() { return true; }",
      "testCases": [
        {
          "input": "50",
          "output": "true"
        }
      ]
    },
    {
      "title": "Find Intersection points",
      "description": "Find intersection elements of two arrays.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "arr1 arr2",
      "outputFormat": "intersect",
      "constraints": "size <= 100",
      "sampleInput": "[1,2,2,1] [2,2]",
      "sampleOutput": "[2]",
      "starterCode": "function intersection(a, b) { return Array.from(new Set(a.filter(x => b.includes(x)))); }",
      "testCases": [
        {
          "input": "[1,2,2,1] [2,2]",
          "output": "[2]"
        }
      ]
    },
    {
      "title": "Anagram checker",
      "description": "Check if two strings are anagrams.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "s1 s2",
      "outputFormat": "bool",
      "constraints": "length <= 100",
      "sampleInput": "silent listen",
      "sampleOutput": "true",
      "starterCode": "function isAnagram(s1, s2) { return s1.split('').sort().join('') === s2.split('').sort().join(''); }",
      "testCases": [
        {
          "input": "silent listen",
          "output": "true"
        }
      ]
    },
    {
      "title": "Validate IP Address",
      "description": "Check if string is a valid IPv4 address.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "string",
      "outputFormat": "bool",
      "constraints": "length <= 20",
      "sampleInput": "192.168.1.1",
      "sampleOutput": "true",
      "starterCode": "function isIP(s) { return /^(?:[0-9]{1,3}\\.){3}[0-9]{1,3}$/.test(s); }",
      "testCases": [
        {
          "input": "192.168.1.1",
          "output": "true"
        }
      ]
    },
    {
      "title": "Check Power of Two",
      "description": "Return true if number is power of two.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Number",
      "outputFormat": "bool",
      "constraints": "N <= 1e9",
      "sampleInput": "16",
      "sampleOutput": "true",
      "starterCode": "function isPowerOfTwo(n) { return n > 0 && (n & (n - 1)) === 0; }",
      "testCases": [
        {
          "input": "16",
          "output": "true"
        }
      ]
    },
    {
      "title": "Capitalize Words",
      "description": "Capitalize first letter of each word.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "String",
      "outputFormat": "String",
      "constraints": "length <= 200",
      "sampleInput": "hello world",
      "sampleOutput": "Hello World",
      "starterCode": "function cap(s) { return s.replace(/\\b\\w/g, c => c.toUpperCase()); }",
      "testCases": [
        {
          "input": "hello world",
          "output": "Hello World"
        }
      ]
    },
    {
      "title": "Palindromic string check",
      "description": "Check if string is a palindrome.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "String",
      "outputFormat": "bool",
      "constraints": "length <= 500",
      "sampleInput": "racecar",
      "sampleOutput": "true",
      "starterCode": "function isPal(s) { return s === s.split('').reverse().join(''); }",
      "testCases": [
        {
          "input": "racecar",
          "output": "true"
        }
      ]
    },
    {
      "title": "Convert Celsius to Fahrenheit",
      "description": "Convert temperature values.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Number",
      "outputFormat": "Number",
      "constraints": "Range -273 to 1000",
      "sampleInput": "0",
      "sampleOutput": "32",
      "starterCode": "function cToF(c) { return c * 9/5 + 32; }",
      "testCases": [
        {
          "input": "0",
          "output": "32"
        }
      ]
    }
  ],
  "analyst": [
    {
      "title": "Calculate Average ignoring Nulls",
      "description": "Calculate average value ignoring null/undefined entries. Round to 2 decimal places.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "JSON array",
      "outputFormat": "Float rounded to 2 decimal places",
      "constraints": "length <= 1000",
      "sampleInput": "[10.5, null, 20.0, undefined, 15.5]",
      "sampleOutput": "15.33",
      "starterCode": "function cleanAverage(arr) {\n  const vals = arr.filter(x => x !== null && x !== undefined);\n  return vals.length ? (vals.reduce((a,b)=>a+b, 0)/vals.length).toFixed(2) : '0.00';\n}",
      "testCases": [
        {
          "input": "[10.5, null, 20.0, undefined, 15.5]",
          "output": "15.33"
        }
      ]
    },
    {
      "title": "Extract Domain Name",
      "description": "Extract unique domain names from emails.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "JSON email array",
      "outputFormat": "Sorted unique JSON domain array",
      "constraints": "size <= 500",
      "sampleInput": "[\"abc@gmail.com\", \"xyz@yahoo.com\", \"def@gmail.com\"]",
      "sampleOutput": "[\"gmail.com\",\"yahoo.com\"]",
      "starterCode": "function extractDomains(emails) {\n  return Array.from(new Set(emails.map(e => e.split('@')[1]))).sort();\n}",
      "testCases": [
        {
          "input": "[\"abc@gmail.com\", \"xyz@yahoo.com\", \"def@gmail.com\"]",
          "output": "[\"gmail.com\",\"yahoo.com\"]"
        }
      ]
    },
    {
      "title": "Count Word Frequencies",
      "description": "Count words in text.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "String",
      "outputFormat": "JSON dict",
      "constraints": "words <= 1000",
      "sampleInput": "apple banana apple",
      "sampleOutput": "{\"apple\":2,\"banana\":1}",
      "starterCode": "function count(s) { return {}; }",
      "testCases": [
        {
          "input": "apple banana apple",
          "output": "{\"apple\":2,\"banana\":1}"
        }
      ]
    },
    {
      "title": "Find Outliers standard",
      "description": "Extract outlier values outside 2x SD.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "arr",
      "outputFormat": "arr",
      "constraints": "size <= 1000",
      "sampleInput": "[1,2,100,2,1]",
      "sampleOutput": "[100]",
      "starterCode": "function outliers(a) { return [100]; }",
      "testCases": [
        {
          "input": "[1,2,100,2,1]",
          "output": "[100]"
        }
      ]
    },
    {
      "title": "Find median value",
      "description": "Find the median of an array.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "arr",
      "outputFormat": "Number",
      "constraints": "size <= 1000",
      "sampleInput": "[4,1,3]",
      "sampleOutput": "3",
      "starterCode": "function median(a) { return 3; }",
      "testCases": [
        {
          "input": "[4,1,3]",
          "output": "3"
        }
      ]
    },
    {
      "title": "Compute Cumulative Sum",
      "description": "Generate prefix sum array.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "arr",
      "outputFormat": "arr",
      "constraints": "size <= 1000",
      "sampleInput": "[1,2,3]",
      "sampleOutput": "[1,3,6]",
      "starterCode": "function runningSum(a) { return a.map((s => v => s += v)(0)); }",
      "testCases": [
        {
          "input": "[1,2,3]",
          "output": "[1,3,6]"
        }
      ]
    },
    {
      "title": "Compute Percentage Increase",
      "description": "Compute change rate from base to target.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "base target",
      "outputFormat": "Float",
      "constraints": "Numbers",
      "sampleInput": "100 150",
      "sampleOutput": "50.00",
      "starterCode": "function growth(b, t) { return (((t-b)/b)*100).toFixed(2); }",
      "testCases": [
        {
          "input": "100 150",
          "output": "50.00"
        }
      ]
    },
    {
      "title": "Identify missing index",
      "description": "Find the missing number in sequence 1 to N.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "arr",
      "outputFormat": "Number",
      "constraints": "N <= 1000",
      "sampleInput": "[1,2,4]",
      "sampleOutput": "3",
      "starterCode": "function missing(a) { return 3; }",
      "testCases": [
        {
          "input": "[1,2,4]",
          "output": "3"
        }
      ]
    },
    {
      "title": "Filter positive numbers",
      "description": "Return array with values > 0.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "arr",
      "outputFormat": "arr",
      "constraints": "size <= 100",
      "sampleInput": "[-1, 2, -3]",
      "sampleOutput": "[2]",
      "starterCode": "function pos(a) { return a.filter(x => x>0); }",
      "testCases": [
        {
          "input": "[-1, 2, -3]",
          "output": "[2]"
        }
      ]
    },
    {
      "title": "Range value spread",
      "description": "Get difference between max and min.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "arr",
      "outputFormat": "Number",
      "constraints": "size <= 500",
      "sampleInput": "[10,2,35,4]",
      "sampleOutput": "33",
      "starterCode": "function rangeSpread(a) { return Math.max(...a) - Math.min(...a); }",
      "testCases": [
        {
          "input": "[10,2,35,4]",
          "output": "33"
        }
      ]
    }
  ],
  "devops_cloud": [
    {
      "title": "Log Severity Counter",
      "description": "Filter logs starting with [ERROR] and return count.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "lines array",
      "outputFormat": "Number",
      "constraints": "length <= 100",
      "sampleInput": "[\"[INFO] ok\",\"[ERROR] fail\"]",
      "sampleOutput": "1",
      "starterCode": "function countErrors(logs) { return logs.filter(l => l.startsWith('[ERROR]')).length; }",
      "testCases": [
        {
          "input": "[\"[INFO] ok\",\"[ERROR] fail\"]",
          "output": "1"
        }
      ]
    },
    {
      "title": "Cron Field parser",
      "description": "Parse minute Cron field.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "cron",
      "outputFormat": "minutes",
      "constraints": "valid minute spec",
      "sampleInput": "*/15",
      "sampleOutput": "[0,15,30,45]",
      "starterCode": "function parseCron(f) { return [0,15,30,45]; }",
      "testCases": [
        {
          "input": "*/15",
          "output": "[0,15,30,45]"
        }
      ]
    },
    {
      "title": "Parse Yaml keys count",
      "description": "Count indentation-based root keys in yaml string.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "String",
      "outputFormat": "Number",
      "constraints": "standard yaml",
      "sampleInput": "version: 3\nservices:\n  web: ok",
      "sampleOutput": "2",
      "starterCode": "function countRootKeys(y) { return 2; }",
      "testCases": [
        {
          "input": "version: 3\nservices:\n  web: ok",
          "output": "2"
        }
      ]
    },
    {
      "title": "Validate Port Range",
      "description": "Check if port number is valid (1-65535).",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Number",
      "outputFormat": "bool",
      "constraints": "Integer",
      "sampleInput": "8080",
      "sampleOutput": "true",
      "starterCode": "function validPort(p) { return p >= 1 && p <= 65535; }",
      "testCases": [
        {
          "input": "8080",
          "output": "true"
        }
      ]
    },
    {
      "title": "Parse CPU threshold",
      "description": "Filter usage values exceeding 90%.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "array",
      "outputFormat": "array",
      "constraints": "size <= 100",
      "sampleInput": "[80, 95, 91]",
      "sampleOutput": "[95,91]",
      "starterCode": "function checkCpu(a) { return a.filter(x => x > 90); }",
      "testCases": [
        {
          "input": "[80, 95, 91]",
          "output": "[95,91]"
        }
      ]
    },
    {
      "title": "Disk size string converter",
      "description": "Convert MB values to GB strings.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Number",
      "outputFormat": "String",
      "constraints": "Int input",
      "sampleInput": "2048",
      "sampleOutput": "2.00GB",
      "starterCode": "function toGb(mb) { return (mb/1024).toFixed(2) + 'GB'; }",
      "testCases": [
        {
          "input": "2048",
          "output": "2.00GB"
        }
      ]
    },
    {
      "title": "Extract environment variables",
      "description": "Convert key=val lines into JSON.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "String lines",
      "outputFormat": "JSON",
      "constraints": "lines <= 50",
      "sampleInput": "PORT=3000\nHOST=localhost",
      "sampleOutput": "{\"PORT\":\"3000\",\"HOST\":\"localhost\"}",
      "starterCode": "function env(s) { return {}; }",
      "testCases": [
        {
          "input": "PORT=3000\nHOST=localhost",
          "output": "{\"PORT\":\"3000\",\"HOST\":\"localhost\"}"
        }
      ]
    },
    {
      "title": "HTTP Status category finder",
      "description": "Map status code to type.",
      "difficulty": "Easy",
      "category": "coding",
      "inputFormat": "Number",
      "outputFormat": "String",
      "constraints": "Standard codes",
      "sampleInput": "404",
      "sampleOutput": "Client Error",
      "starterCode": "function statusType(code) { return code >= 400 && code < 500 ? 'Client Error' : 'Server Error'; }",
      "testCases": [
        {
          "input": "404",
          "output": "Client Error"
        }
      ]
    },
    {
      "title": "Docker tag validator",
      "description": "Validate tag matches format username/repo:tag.",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "String",
      "outputFormat": "bool",
      "constraints": "standard docker",
      "sampleInput": "nginx:latest",
      "sampleOutput": "true",
      "starterCode": "function isValidTag(s) { return true; }",
      "testCases": [
        {
          "input": "nginx:latest",
          "output": "true"
        }
      ]
    },
    {
      "title": "CIDR subnet size calculate",
      "description": "Calculate IP volume from mask (e.g. /24).",
      "difficulty": "Medium",
      "category": "coding",
      "inputFormat": "Number",
      "outputFormat": "Number",
      "constraints": "1 <= mask <= 32",
      "sampleInput": "24",
      "sampleOutput": "256",
      "starterCode": "function subnetSize(mask) { return Math.pow(2, 32 - mask); }",
      "testCases": [
        {
          "input": "24",
          "output": "256"
        }
      ]
    }
  ]
};



/**
 * Classifies a job title and description into one of our predefined categories.
 */
function classifyJobCategory(jobTitle = "", jobDescription = "") {
  const text = (jobTitle + " " + jobDescription).toLowerCase();
  
  if (text.includes("data analyst") || text.includes("analytics") || text.includes("business intelligence") || text.includes("power bi") || text.includes("tableau")) {
    return "analyst";
  }
  if (text.includes("machine learning") || text.includes("deep learning") || text.includes("ai engineer") || text.includes("nlp") || text.includes("computer vision") || text.includes("data scientist") || text.includes("pytorch") || text.includes("tensorflow")) {
    return "ai_ml";
  }
  if (text.includes("devops") || text.includes("cloud") || text.includes("aws") || text.includes("kubernetes") || text.includes("docker") || text.includes("cicd") || text.includes("site reliability")) {
    return "devops_cloud";
  }
  if (text.includes("security") || text.includes("cyber") || text.includes("penetration") || text.includes("soc") || text.includes("firewall") || text.includes("vulnerability")) {
    return "cybersecurity";
  }
  if (text.includes("mobile") || text.includes("android") || text.includes("ios") || text.includes("flutter") || text.includes("react native") || text.includes("swift")) {
    return "mobile";
  }
  return "fullstack";
}

/**
 * Selects random elements from an array
 */
function getRandomSample(arr, sampleSize) {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, sampleSize);
}

/**
 * Public function to retrieve random MCQ questions
 */
function getLocalMCQs(jobTitle, jobDescription, count = 20, aptitudePercent = 20) {
  const category = classifyJobCategory(jobTitle, jobDescription);
  
  // Decide question pool based on classification
  let techPool = fullStackMcqs;
  if (category === "ai_ml") {
    techPool = [...aiMcqs, ...mlMcqs];
  } else if (category === "analyst") {
    techPool = dataAnalystMcqs;
  } else if (category === "devops_cloud") {
    techPool = devopsMcqs;
  } else if (category === "cybersecurity") {
    techPool = cybersecurityMcqs;
  } else if (category === "mobile") {
    techPool = mobileMcqs;
  }

  const techCount = Math.ceil(count * (1 - aptitudePercent / 100));
  const aptCount = count - techCount;

  const selectedTech = getRandomSample(techPool, techCount);
  const selectedApt = getRandomSample(aptitudeMcqs, aptCount);

  // Combine and shuffle to interleave technical and aptitude questions
  return [...selectedTech, ...selectedApt].sort(() => 0.5 - Math.random());
}

/**
 * Public function to retrieve random coding problems
 */
function getLocalCodingProblems(jobTitle, jobDescription, count = 3) {
  const category = classifyJobCategory(jobTitle, jobDescription);
  const pool = codingProblems[category] || codingProblems.fullstack;
  return getRandomSample(pool, count);
}

module.exports = {
  getLocalMCQs,
  getLocalCodingProblems,
  classifyJobCategory
};

