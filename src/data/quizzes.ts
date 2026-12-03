import { ML_JARGON_ITEMS } from './jargon';

export type QuizQuestion = { q: string; options: string[]; answer: number; why: string; hint?: string };

/** Two quick checks per lesson. Getting both right marks the lesson as understood. */
export const QUIZZES: Record<string, QuizQuestion[]> = {
  ml: [
    { q: 'What does a machine learning model learn from?', options: ['Rules a programmer writes by hand', 'Examples of inputs paired with outcomes', 'Random guesses it never checks'], answer: 1, why: 'ML finds the pattern from examples instead of hand-written rules.' },
    { q: 'After training, what is the model actually good for?', options: ['Making predictions on new examples it has never seen', 'Storing the training data exactly', 'Speeding up the computer'], answer: 0, why: 'The whole point is generalising to new inputs.' },
  ],
  'vectors-dot': [
    { q: 'Two vectors point in exactly opposite directions. Their dot product is…', options: ['Positive', 'Zero', 'Negative'], answer: 2, why: 'Opposite directions give a negative dot product. Perpendicular gives zero.' },
    { q: 'Why do language models care about dot products?', options: ['They measure how similar two vectors are', 'They sort words alphabetically', 'They compress files'], answer: 0, why: 'A large dot product means the vectors point the same way, so the meanings are similar. Attention is built on this.' },
  ],
  'matrix-transform': [
    { q: 'Multiplying a vector by a matrix…', options: ['Always leaves it unchanged', 'Moves it: rotating, stretching or shearing space', 'Deletes it'], answer: 1, why: 'A matrix is a recipe for transforming space, and every vector moves with it.' },
    { q: 'A neural network layer is mostly…', options: ['A matrix multiplication followed by a bend (activation)', 'A lookup table', 'A sorting algorithm'], answer: 0, why: 'Layer = W·x + b, then a non-linearity.' },
  ],
  probability: [
    { q: 'For a bell curve, about what share of values fall within ±1σ of the mean?', options: ['About 25%', 'About 68%', 'About 99%'], answer: 1, why: 'The 68–95–99.7 rule: ±1σ, ±2σ and ±3σ.' },
    { q: 'Why do sums of many small random effects look bell-shaped?', options: ['The central limit theorem', 'Rounding errors', 'Computers prefer curves'], answer: 0, why: 'The CLT says sums of many independent variables tend to a normal distribution.' },
  ],
  bayes: [
    { q: 'A disease affects 1% of people. A good test says you are positive. Your chance of being sick is most likely…', options: ['About 90%', 'Much lower than the test accuracy, because the disease is rare', 'Exactly 1%'], answer: 1, why: 'False alarms from the 99% healthy people swamp the true positives.' },
    { q: 'In Bayes’ theorem, the "prior" is…', options: ['What you believed before seeing the evidence', 'The test result', 'The final answer'], answer: 0, why: 'Posterior ∝ likelihood × prior.' },
  ],
  derivative: [
    { q: 'At the very bottom of a smooth valley, the derivative is…', options: ['Large and positive', 'Zero', 'Large and negative'], answer: 1, why: 'Flat means slope zero. Optimisers look for these points.' },
    { q: 'The derivative of the loss tells a weight…', options: ['Which way (and how strongly) to move to reduce the loss', 'Its final value', 'How many layers there are'], answer: 0, why: 'The slope points uphill, so step the other way.' },
  ],
  'chain-rule': [
    { q: 'If y depends on u and u depends on x, then dy/dx equals…', options: ['dy/du + du/dx', 'dy/du × du/dx', 'dy/du ÷ du/dx'], answer: 1, why: 'Rates of change multiply along the chain.' },
    { q: 'Which algorithm is the chain rule applied over a whole network?', options: ['k-means', 'Backpropagation', 'PCA'], answer: 1, why: 'Backprop multiplies local derivatives layer by layer.' },
  ],
  knn: [
    { q: 'How does k-NN classify a new point?', options: ['It takes a vote among the k closest training points', 'It fits a straight line', 'It picks a class at random'], answer: 0, why: 'Neighbours vote. No training step needed.' },
    { q: 'With k = 1, the decision boundary tends to be…', options: ['Very smooth', 'Jagged, and it overfits noise', 'A perfect circle'], answer: 1, why: 'A single neighbour follows every noisy point. Larger k smooths it.' },
  ],
  kmeans: [
    { q: 'k-means repeats which two steps?', options: ['Assign points to the nearest centre, then move each centre to its points’ average', 'Sort, then shuffle', 'Add noise, then remove it'], answer: 0, why: 'Assign → update, until nothing changes.' },
    { q: 'Does k-means need labelled data?', options: ['Yes, every point needs a label', 'No, it finds groups on its own (unsupervised)', 'Only for half the points'], answer: 1, why: 'It discovers clusters without labels.' },
  ],
  'decision-tree': [
    { q: 'Each split in a decision tree asks…', options: ['A yes/no question about one feature, like "is x < 0.45?"', 'The model to restart', 'For more data'], answer: 0, why: 'Trees play 20 questions with axis-aligned cuts.' },
    { q: 'A very deep tree with no limits tends to…', options: ['Underfit', 'Memorise noise and overfit', 'Become a straight line'], answer: 1, why: 'It keeps splitting until each box holds one noisy point.' },
  ],
  ensemble: [
    { q: 'Why does a random forest beat a single tree?', options: ['Its trees make different mistakes, and voting cancels them out', 'It uses one huge tree', 'It ignores the data'], answer: 0, why: 'Averaging reduces variance when errors aren’t perfectly correlated.' },
    { q: 'How are the trees in a random forest made different?', options: ['Each trains on a random resample of the data', 'They all use identical data', 'They are trained on labels only'], answer: 0, why: 'Bootstrap samples (and random feature choices) keep them diverse.' },
  ],
  svm: [
    { q: 'Which line does an SVM choose?', options: ['The one with the widest empty margin between classes', 'The first one it finds', 'The one through the most points'], answer: 0, why: 'Maximum margin means more room for error on new points.' },
    { q: 'What are support vectors?', options: ['All training points', 'The points touching the margin that hold the line in place', 'Points far from the boundary'], answer: 1, why: 'Only those points decide where the boundary goes.' },
  ],
  pca: [
    { q: 'PCA’s first component points along…', options: ['The direction of greatest spread (variance)', 'The x-axis, always', 'The direction of least spread'], answer: 0, why: 'It keeps the direction that preserves the most information.' },
    { q: 'PCA is mostly used to…', options: ['Reduce many features to a few while keeping most of the variation', 'Label data', 'Generate images'], answer: 0, why: 'Dimensionality reduction: compress, visualise, denoise.' },
  ],
  'linear-regression': [
    { q: 'Linear regression finds the line that minimises…', options: ['The sum of squared vertical errors', 'The number of points above the line', 'The slope'], answer: 0, why: 'Least squares: make the squared residuals as small as possible.' },
    { q: 'In y = m·x + b, what does m control?', options: ['Where the line crosses the y-axis', 'How steep the line is', 'The noise'], answer: 1, why: 'm is the slope. b is the intercept.' },
  ],
  'loss-function': [
    { q: 'A loss function is…', options: ['A single number measuring how wrong the model is', 'The learning rate', 'A type of layer'], answer: 0, why: 'Training means pushing this number down.' },
    { q: 'Why square the errors in mean squared error?', options: ['So big misses count much more, and negatives can’t cancel positives', 'To make the maths harder', 'To make training slower'], answer: 0, why: 'Squaring is always positive and punishes large errors.' },
  ],
  'gradient-descent': [
    { q: 'Gradient descent updates weights by stepping…', options: ['In the direction of the gradient', 'Opposite to the gradient', 'Randomly'], answer: 1, why: 'The gradient points uphill, so step the other way to go downhill.' },
    { q: 'Gradient descent is like…', options: ['Walking downhill in fog by feeling the slope under your feet', 'Reading a map of the whole mountain', 'Teleporting to the bottom'], answer: 0, why: 'It only knows the local slope, step by step.' },
  ],
  'learning-rate': [
    { q: 'A learning rate that is far too large will…', options: ['Converge slowly but surely', 'Overshoot and bounce around or blow up', 'Do nothing'], answer: 1, why: 'Steps leap over the valley floor.' },
    { q: 'A learning rate that is far too small will…', options: ['Make training painfully slow', 'Diverge', 'Skip the minimum'], answer: 0, why: 'Tiny steps take forever.' },
  ],
  'momentum-adam': [
    { q: 'What does momentum add to gradient descent?', options: ['A running average of past steps, so it keeps rolling through bumps', 'Random noise', 'More layers'], answer: 0, why: 'Like a heavy ball, it smooths zig-zags and speeds up along valleys.' },
    { q: 'Adam is popular because it…', options: ['Adapts the step size for each weight automatically', 'Needs no data', 'Uses no gradients'], answer: 0, why: 'It scales steps by each weight’s recent gradient size.' },
  ],
  normalization: [
    { q: 'Why normalise inputs, for example to mean 0 and spread 1?', options: ['So no feature dominates just because of its units, and training is smoother', 'To delete outliers', 'To add more data'], answer: 0, why: 'A round loss bowl is easier to descend than a long thin one.' },
    { q: 'LayerNorm and BatchNorm normalise…', options: ['Activations inside the network', 'Only the labels', 'The learning rate'], answer: 0, why: 'They keep the signals between layers well-scaled.' },
  ],
  'train-test-split': [
    { q: 'Why keep a test set the model never trains on?', options: ['To measure honestly how it does on new data', 'To train faster', 'To make the model bigger'], answer: 0, why: 'Scores on training data are flattering. Test data is the real exam.' },
    { q: 'Tuning settings again and again on the test set leads to…', options: ['An honest score', 'An over-optimistic score, because you are fitting the test set', 'Nothing'], answer: 1, why: 'That’s what a separate validation set is for.' },
  ],
  'bias-variance': [
    { q: 'A model that is too simple for the data has…', options: ['High bias (underfits)', 'High variance (overfits)', 'No error'], answer: 0, why: 'It can’t bend enough to follow the real pattern.' },
    { q: 'A very wiggly model that fits every training point has…', options: ['High bias', 'High variance: it changes a lot with new data', 'Perfect generalisation'], answer: 1, why: 'It chases noise, so it overfits.' },
  ],
  regularization: [
    { q: 'L2 regularisation (weight decay) adds a penalty for…', options: ['Large weights', 'Small datasets', 'Too few layers'], answer: 0, why: 'Shrinking weights gives smoother, simpler fits.' },
    { q: 'Turning up the regularisation strength λ a lot will…', options: ['Make the model wiggle more', 'Make the model simpler, eventually underfitting', 'Have no effect'], answer: 1, why: 'Too much λ flattens the model.' },
  ],
  'precision-recall': [
    { q: 'Precision answers…', options: ['Of everything I flagged, how much was right?', 'Of all real positives, how many did I catch?', 'How fast is the model?'], answer: 0, why: 'Precision = TP / (TP + FP).' },
    { q: 'For a cancer screening test, which do you usually prioritise?', options: ['Recall: don’t miss real cases', 'Precision only', 'Neither'], answer: 0, why: 'Missing a real case is costlier than a false alarm that gets re-checked.' },
  ],
  'minibatch-epoch': [
    { q: 'One epoch means…', options: ['One full pass over the entire training set', 'One weight update', 'One layer'], answer: 0, why: 'An epoch is many mini-batch steps.' },
    { q: 'Why use mini-batches instead of the whole dataset at once?', options: ['Faster, more frequent updates that still point roughly downhill', 'They are more accurate per step', 'They need no gradients'], answer: 0, why: 'A noisy but cheap gradient estimate wins in practice.' },
  ],
  neuron: [
    { q: 'An artificial neuron computes…', options: ['A weighted sum of its inputs plus a bias, passed through an activation', 'The average of all data', 'A random number'], answer: 0, why: 'σ(w·x + b).' },
    { q: 'A single neuron with a threshold can only separate classes with…', options: ['A straight line (or plane)', 'Any curve', 'Circles'], answer: 0, why: 'One neuron is a linear classifier. Curves need layers.' },
  ],
  'neural-net': [
    { q: 'Stacking layers of neurons lets a network…', options: ['Learn curved, complex patterns', 'Only draw straight lines', 'Avoid training'], answer: 0, why: 'Each layer builds on the last, composing simple pieces into complex functions.' },
    { q: 'The hidden layers are "hidden" because…', options: ['We don’t directly see or label their values', 'They are switched off', 'They hold the test set'], answer: 0, why: 'They sit between the input and the output.' },
  ],
  'layers-warp': [
    { q: 'Visually, what does each layer do to the data?', options: ['Bends and stretches space until the classes become separable', 'Deletes points', 'Sorts points by colour'], answer: 0, why: 'After enough warping, a straight line can split the classes.' },
    { q: 'Without non-linear activations, stacking layers…', options: ['Collapses to a single linear transformation', 'Gets more powerful', 'Becomes a decision tree'], answer: 0, why: 'A matrix times a matrix is still just a matrix.' },
  ],
  's-curve-relu': [
    { q: 'Why did ReLU help deep networks train?', options: ['Its slope is 1 for positive inputs, so gradients don’t fade', 'It is curved everywhere', 'It outputs probabilities'], answer: 0, why: 'Sigmoids flatten out and starve gradients. ReLU doesn’t, for positive inputs.' },
    { q: 'ReLU(x) equals…', options: ['max(0, x)', '1 / (1 + e^−x)', 'x²'], answer: 0, why: 'Zero for negatives, identity for positives.' },
  ],
  backprop: [
    { q: 'Backpropagation computes…', options: ['How much each weight contributed to the error', 'The training data', 'The best architecture'], answer: 0, why: 'It sends error signals backwards to get every gradient.' },
    { q: 'Error signals in backprop flow…', options: ['From the output back towards the input', 'From the input to the output only', 'Randomly'], answer: 0, why: 'Hence "back" propagation.' },
  ],
  'overfitting-dropout': [
    { q: 'Dropout randomly switches off neurons during training to…', options: ['Stop the network relying on any one neuron, reducing overfitting', 'Make it faster at test time', 'Add more data'], answer: 0, why: 'It forces redundant, robust features.' },
    { q: 'The classic sign of overfitting is…', options: ['Training loss keeps falling while validation loss rises', 'Both losses rise', 'Both losses are equal'], answer: 0, why: 'It memorises training data at the expense of new data.' },
  ],
  'cross-entropy': [
    { q: 'Cross-entropy punishes most heavily when the model is…', options: ['Confident and wrong', 'Unsure but right', 'Confident and right'], answer: 0, why: '−log(p) explodes as the probability of the true class goes to 0.' },
    { q: 'If the model gives the correct class probability 1.0, the loss is…', options: ['0', '1', 'Infinite'], answer: 0, why: '−log(1) = 0.' },
  ],
  'softmax-temp': [
    { q: 'Softmax turns a list of scores into…', options: ['Probabilities that add up to 1', 'Sorted integers', 'A single word'], answer: 0, why: 'Exponentiate, then normalise.' },
    { q: 'A high temperature makes the distribution…', options: ['Flatter and more random', 'Sharper', 'Unchanged'], answer: 0, why: 'Dividing scores by a big T shrinks the gaps between them.' },
  ],
  cnn: [
    { q: 'A convolution filter…', options: ['Slides the same small pattern detector across the whole image', 'Looks at every pixel with different weights', 'Sorts pixels'], answer: 0, why: 'Shared weights let it detect an edge anywhere.' },
    { q: 'Early CNN layers typically detect…', options: ['Simple edges and colours', 'Whole faces', 'Words'], answer: 0, why: 'Deeper layers combine edges into textures, parts and objects.' },
  ],
  residual: [
    { q: 'A residual (skip) connection computes…', options: ['F(x) + x: the layer adds a correction to its input', 'F(x) × 0', 'Only x'], answer: 0, why: 'The block learns the change, not the whole output.' },
    { q: 'Why do skip connections let networks go 100+ layers deep?', options: ['Gradients get a direct highway back to early layers', 'They remove all non-linearities', 'They shrink the data'], answer: 0, why: 'The +x path carries the gradient through unchanged.' },
  ],
  autoencoder: [
    { q: 'An autoencoder is trained to…', options: ['Rebuild its own input after squeezing it through a bottleneck', 'Classify cats and dogs', 'Predict the next word'], answer: 0, why: 'Reconstruction forces it to keep the essential information.' },
    { q: 'Two points close together in latent space usually decode to…', options: ['Similar-looking outputs', 'Opposite outputs', 'Noise'], answer: 0, why: 'Latent space is a map of meaning.' },
  ],
  gan: [
    { q: 'In a GAN, the generator’s goal is to…', options: ['Fool the discriminator with fakes that look real', 'Label real images', 'Compress images'], answer: 0, why: 'The forger versus the detective.' },
    { q: 'If training reaches the ideal balance, the discriminator outputs about…', options: ['0.5 for everything: it can’t tell real from fake', '1 for fakes', '0 for real data'], answer: 0, why: 'A perfect generator leaves the detective guessing.' },
  ],
  diffusion: [
    { q: 'What is a diffusion model’s network trained to predict?', options: ['The noise that was added to an image', 'The image caption', 'The next pixel'], answer: 0, why: 'Then generation subtracts the predicted noise, step by step.' },
    { q: 'Where does generation start?', options: ['From pure random noise', 'From a finished photo', 'From a text file'], answer: 0, why: 'Denoising static step by step makes a new image appear.' },
  ],
  rnn: [
    { q: 'An RNN reads a sentence…', options: ['One word at a time, updating a hidden memory', 'All at once in parallel', 'Backwards only'], answer: 0, why: 'The hidden state is passed along like a relay baton.' },
    { q: 'What is the main weakness that transformers fixed?', options: ['Early words fade from memory, and training can’t run in parallel', 'RNNs are too accurate', 'RNNs can’t read numbers'], answer: 0, why: 'Attention looks straight back at any word, all at once.' },
  ],
  bpe: [
    { q: 'Byte-pair encoding builds its vocabulary by…', options: ['Repeatedly merging the most frequent adjacent pair of symbols', 'Using a dictionary', 'Picking random letters'], answer: 0, why: 'Common chunks like "ing" or "low" become single tokens.' },
    { q: 'A rare word not in the vocabulary gets…', options: ['Split into smaller known pieces', 'Thrown away', 'Replaced with "unknown"'], answer: 0, why: 'Subwords mean nothing is ever truly out of vocabulary.' },
  ],
  'tokens-embeddings': [
    { q: 'An embedding turns each token into…', options: ['A vector of numbers where similar meanings sit close together', 'A picture', 'Its dictionary definition'], answer: 0, why: 'Meaning becomes geometry.' },
    { q: 'king − man + woman ≈ ?', options: ['queen', 'prince', 'apple'], answer: 0, why: 'Directions in embedding space capture relationships.' },
  ],
  'positional-encoding': [
    { q: 'Why do transformers need positional encoding?', options: ['Attention alone ignores word order', 'To make words longer', 'To save memory'], answer: 0, why: 'Without it, "dog bites man" and "man bites dog" look the same.' },
    { q: 'Sinusoidal encodings use waves of different speeds, like…', options: ['A clock’s second, minute and hour hands', 'A single light switch', 'A random dice roll'], answer: 0, why: 'Together they give each position a unique fingerprint.' },
  ],
  'self-attention': [
    { q: 'In self-attention, each word…', options: ['Looks at every other word and takes a weighted mix of them', 'Only sees the word before it', 'Ignores context'], answer: 0, why: 'Weights come from query·key similarity.' },
    { q: 'Why divide by √d_k in attention?', options: ['To stop dot products getting so large that softmax saturates', 'To make it slower', 'To count words'], answer: 0, why: 'Keeps gradients healthy.' },
  ],
  'pretrain-finetune': [
    { q: 'Pre-training a language model means…', options: ['Learning to predict the next word on huge amounts of text', 'Labelling every sentence by hand', 'Training on one task only'], answer: 0, why: 'Self-supervised learning builds general knowledge.' },
    { q: 'Fine-tuning then…', options: ['Adapts that general model to a specific task with much less data', 'Starts from random weights', 'Deletes the pre-training'], answer: 0, why: 'You reuse what it already knows.' },
  ],
  'scaling-laws': [
    { q: 'Plot loss against model size on log-log axes and you get…', options: ['A nearly straight downward line', 'A random scatter', 'A flat line'], answer: 0, why: 'A power law: L ∝ N^−α.' },
    { q: 'Why did scaling laws matter for GPT-3?', options: ['They let researchers predict a huge model’s loss before training it', 'They made models smaller', 'They replaced data'], answer: 0, why: 'Extrapolating the line justified the 175B bet.' },
  ],
  'decoding-sampling': [
    { q: 'Greedy decoding always…', options: ['Picks the single most likely next word', 'Picks randomly', 'Picks the least likely word'], answer: 0, why: 'Safe but repetitive.' },
    { q: 'Top-p (nucleus) sampling keeps…', options: ['The smallest set of words whose probabilities add up to p', 'Exactly 5 words', 'All words equally'], answer: 0, why: 'It adapts to how confident the model is.' },
  ],
  rag: [
    { q: 'Retrieval-augmented generation (RAG) helps an LLM by…', options: ['Fetching relevant documents and putting them in its context before it answers', 'Retraining it every day', 'Making it larger'], answer: 0, why: 'It reads fresh, specific facts instead of relying on memory.' },
    { q: 'How are the documents usually found?', options: ['By embedding the question and finding the nearest document embeddings', 'Alphabetically', 'At random'], answer: 0, why: 'Similar meaning means nearby vectors.' },
  ],
  lora: [
    { q: 'LoRA fine-tunes a model by…', options: ['Freezing the original weights and training a small low-rank add-on B·A', 'Retraining every weight', 'Deleting layers'], answer: 0, why: 'A tiny fraction of the parameters gets trained.' },
    { q: 'Roughly what share of a GPT-3-sized layer does rank-8 LoRA train?', options: ['About 0.1%', 'About 50%', '100%'], answer: 0, why: '2·d·r ÷ d² ≈ 0.13% for d = 12,288, r = 8.' },
  ],
  'rl-basics': [
    { q: 'A reinforcement learning agent learns from…', options: ['Rewards and penalties for its actions', 'A labelled answer for every step', 'Nothing'], answer: 0, why: 'Trial, error and reward, not answer keys.' },
    { q: 'Why does an agent sometimes take a random action?', options: ['To explore and discover better options', 'Because it is broken', 'To lose on purpose'], answer: 0, why: 'Exploration versus exploitation.' },
  ],
  rlhf: [
    { q: 'In RLHF, what plays the role of the reward?', options: ['A reward model trained on human preference rankings', 'The number of words', 'A fixed formula for "helpful"'], answer: 0, why: 'Humans rank answers, and the reward model learns their taste.' },
    { q: 'Why add a KL penalty during RLHF?', options: ['To stop the model drifting into weird text that games the reward model', 'To make it faster', 'To add data'], answer: 0, why: 'It keeps the policy close to the supervised model.' },
  ],
};

console.assert(ML_JARGON_ITEMS.every((i) => QUIZZES[i.id]?.length), 'every lesson needs a quiz');
